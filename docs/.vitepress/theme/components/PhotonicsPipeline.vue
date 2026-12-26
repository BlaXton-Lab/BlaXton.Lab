<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

interface Stage {
  id: string
  step: string
  title: string
  tool: string
  summary: string
  metrics: { label: string; value: string }[]
}

const stages: Stage[] = [
  {
    id: 'mode',
    step: '01',
    title: '截面建模与模式求解',
    tool: 'FDE / Mode Solver',
    summary: '定义硅或薄膜铌酸锂芯层几何与折射率对比度，提取 TE/TM 模场分布、有效折射率与色散参数。',
    metrics: [
      { label: '芯层尺寸', value: '500 × 220 nm' },
      { label: 'n_eff @ 1550nm', value: '2.438' },
      { label: '限制因子', value: '81.4%' }
    ]
  },
  {
    id: 'propagation',
    step: '02',
    title: '光场传输与耦合仿真',
    tool: '3D FDTD / EME',
    summary: '在耦合区或干涉臂中追踪光波演化，观察渐逝场能量交换、相位差累积与辐射损耗。',
    metrics: [
      { label: '耦合长度', value: '18.6 μm' },
      { label: '分光比', value: '50.4 : 49.6' },
      { label: '插入损耗', value: '0.28 dB' }
    ]
  },
  {
    id: 'response',
    step: '03',
    title: '频谱扫描与工艺容差',
    tool: 'S-Parameter / Monte Carlo',
    summary: '扫描 C 波段波长响应并叠加 ±10 nm 刻蚀偏差，评估谐振峰偏移、消光比与工作带宽。',
    metrics: [
      { label: 'FSR', value: '4.82 nm' },
      { label: '消光比', value: '22.5 dB' },
      { label: '良率窗口', value: '±8 nm' }
    ]
  },
  {
    id: 'layout',
    step: '04',
    title: '版图拼装与 DRC 核查',
    tool: 'gdsfactory / KLayout',
    summary: '将通过仿真的参数化单元接入总线与光栅耦合器，执行最小线宽、弯曲半径与布尔层检查。',
    metrics: [
      { label: '最小曲率半径', value: '12 μm' },
      { label: 'DRC 违规', value: '0 errors' },
      { label: '输出格式', value: 'OASIS / GDSII' }
    ]
  }
]

const activeIndex = ref(0)
const isPlaying = ref(true)
const canvasRef = ref<HTMLCanvasElement | null>(null)

const currentStage = computed(() => stages[activeIndex.value])

let rafId = 0
let timerId: number | undefined
let phase = 0

const startAutoPlay = () => {
  stopAutoPlay()
  if (!isPlaying.value) return
  timerId = window.setInterval(() => {
    activeIndex.value = (activeIndex.value + 1) % stages.length
  }, 4800)
}

const stopAutoPlay = () => {
  if (timerId !== undefined) {
    window.clearInterval(timerId)
    timerId = undefined
  }
}

const selectStage = (idx: number) => {
  activeIndex.value = idx
  startAutoPlay()
}

const togglePlay = () => {
  isPlaying.value = !isPlaying.value
  startAutoPlay()
}

const drawCanvas = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const dpr = window.devicePixelRatio || 1
  const rect = canvas.getBoundingClientRect()
  const w = Math.max(320, rect.width)
  const h = Math.max(220, rect.height)

  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)

  const isDark = document.documentElement.classList.contains('dark')
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.10)' : 'rgba(15, 23, 42, 0.06)'
  const axisColor = isDark ? 'rgba(148, 163, 184, 0.35)' : 'rgba(51, 65, 85, 0.35)'
  const textColor = isDark ? '#cbd5e1' : '#334155'
  const waveA = isDark ? '#38bdf8' : '#0284c7'
  const waveB = isDark ? '#fb923c' : '#ea580c'
  const cladFill = isDark ? 'rgba(56, 189, 248, 0.12)' : 'rgba(2, 132, 199, 0.08)'

  // 网格背景（仿真坐标感）
  ctx.strokeStyle = gridColor
  ctx.lineWidth = 1
  const step = 28
  for (let x = 0; x <= w; x += step) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
  }
  for (let y = 0; y <= h; y += step) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }

  const padX = 36
  const padY = 28
  const plotW = w - padX * 2
  const plotH = h - padY * 2
  const midY = padY + plotH / 2

  phase += isPlaying.value ? 0.045 : 0

  const idx = activeIndex.value

  if (idx === 0) {
    // 01 截面模场：包层 + 芯层 + 高斯/TE 基模轮廓
    const coreW = Math.min(110, plotW * 0.24)
    const coreH = Math.min(54, plotH * 0.26)
    const cx = padX + plotW * 0.36
    const cy = midY

    ctx.fillStyle = cladFill
    ctx.fillRect(padX, padY, plotW * 0.72, plotH)

    ctx.strokeStyle = axisColor
    ctx.strokeRect(coreW ? cx - coreW / 2 : 0, cy - coreH / 2, coreW, coreH)

    // 模场强度包络（随相位轻微呼吸）
    const amp = (plotH * 0.34) * (0.94 + 0.06 * Math.sin(phase * 1.4))
    ctx.beginPath()
    for (let i = 0; i <= 120; i++) {
      const t = i / 120
      const x = padX + t * plotW * 0.72
      const dx = (x - cx) / (coreW * 0.72)
      const env = Math.exp(-dx * dx * 1.6)
      const y = cy - env * amp
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = waveA
    ctx.lineWidth = 2.2
    ctx.stroke()

    // 右侧色散曲线示意
    const rx = padX + plotW * 0.78
    const rw = plotW * 0.22
    ctx.strokeStyle = axisColor
    ctx.strokeRect(rx, padY, rw, plotH)
    ctx.beginPath()
    for (let i = 0; i <= 40; i++) {
      const t = i / 40
      const x = rx + t * rw
      const y = padY + plotH * (0.82 - 0.58 * Math.pow(t, 0.72))
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = waveB
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.fillStyle = textColor
    ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillText('Cross-Section |E|²', padX + 8, padY + 16)
    ctx.fillText('n_eff(λ)', rx + 8, padY + 16)
  } else if (idx === 1) {
    // 02 定向耦合器传播：两条波导 + 能量转移包络
    const y1 = midY - 26
    const y2 = midY + 26

    ctx.strokeStyle = axisColor
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(padX, y1)
    ctx.lineTo(padX + plotW, y1)
    ctx.moveTo(padX, y2)
    ctx.lineTo(padX + plotW, y2)
    ctx.stroke()
    ctx.setLineDash([])

    const samples = 180
    // 上臂光强演化
    ctx.beginPath()
    for (let i = 0; i <= samples; i++) {
      const t = i / samples
      const x = padX + t * plotW
      const coupling = Math.cos(t * Math.PI * 0.52)
      const carrier = Math.cos(t * 28 - phase * 2.4)
      const y = y1 + carrier * (14 * coupling + 4)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = waveA
    ctx.lineWidth = 2
    ctx.stroke()

    // 下臂耦合光强演化
    ctx.beginPath()
    for (let i = 0; i <= samples; i++) {
      const t = i / samples
      const x = padX + t * plotW
      const coupling = Math.sin(t * Math.PI * 0.52)
      const carrier = Math.cos(t * 28 - phase * 2.4 + 0.6)
      const y = y2 + carrier * (14 * coupling + 2)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = waveB
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.fillStyle = textColor
    ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillText('Port 1 (Input)  →  Coupling Region  →  50/50 Split', padX + 8, padY + 16)
  } else if (idx === 2) {
    // 03 频谱扫描：微环/MZI 透射谱 + 扫描游标
    ctx.strokeStyle = axisColor
    ctx.beginPath()
    ctx.moveTo(padX, padY + plotH)
    ctx.lineTo(padX + plotW, padY + plotH)
    ctx.moveTo(padX, padY)
    ctx.lineTo(padX, padY + plotH)
    ctx.stroke()

    const samples = 220
    ctx.beginPath()
    for (let i = 0; i <= samples; i++) {
      const t = i / samples
      const x = padX + t * plotW
      const comb = Math.pow(Math.sin(t * Math.PI * 5.2), 2)
      const notch = 1 - 0.78 * Math.exp(-Math.pow((t * 5.2 - Math.round(t * 5.2)) * 7.5, 2))
      const y = padY + plotH * (0.18 + 0.72 * notch * (0.75 + 0.25 * comb))
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = waveA
    ctx.lineWidth = 2.1
    ctx.stroke()

    const scanT = (Math.sin(phase * 0.35) + 1) * 0.5
    const scanX = padX + scanT * plotW
    ctx.strokeStyle = waveB
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(scanX, padY)
    ctx.lineTo(scanX, padY + plotH)
    ctx.stroke()

    ctx.fillStyle = textColor
    ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillText('1530 nm', padX + 4, padY + plotH + 18)
    ctx.fillText('1570 nm', padX + plotW - 52, padY + plotH + 18)
    ctx.fillText(`λ_scan = ${(1530 + scanT * 40).toFixed(1)} nm`, scanX + 6, padY + 16)
  } else {
    // 04 版图与 DRC：总线 + 弯曲波导 + 检查框
    const bx = padX + 16
    const by = padY + 20
    const bw = plotW - 32
    const bh = plotH - 40

    ctx.strokeStyle = waveA
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(bx, by + bh * 0.3)
    ctx.lineTo(bx + bw * 0.45, by + bh * 0.3)
    ctx.quadraticCurveTo(bx + bw * 0.68, by + bh * 0.3, bx + bw * 0.68, by + bh * 0.72)
    ctx.lineTo(bx + bw, by + bh * 0.72)
    ctx.stroke()

    ctx.strokeStyle = waveB
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(bx, by + bh * 0.72)
    ctx.lineTo(bx + bw * 0.42, by + bh * 0.72)
    ctx.stroke()

    // 扫描式 DRC 高亮框
    const boxX = bx + ((phase * 45) % Math.max(40, bw - 80))
    ctx.strokeStyle = isDark ? 'rgba(74, 222, 128, 0.85)' : 'rgba(22, 163, 74, 0.85)'
    ctx.setLineDash([5, 4])
    ctx.strokeRect(boxX, by + 8, 68, bh - 16)
    ctx.setLineDash([])

    ctx.fillStyle = textColor
    ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillText('GDSII Layer 1/0 (Si) · DRC PASS', bx + 6, by - 4)
  }

  rafId = window.requestAnimationFrame(drawCanvas)
}

watch(activeIndex, () => {
  phase = 0
})

onMounted(() => {
  startAutoPlay()
  rafId = window.requestAnimationFrame(drawCanvas)
})

onBeforeUnmount(() => {
  stopAutoPlay()
  window.cancelAnimationFrame(rafId)
})
</script>

<template>
  <section class="photonics-pipeline">
    <div class="pipeline-header">
      <div>
        <p class="pipeline-kicker">DESIGN & SIMULATION WORKFLOW</p>
        <h2>器件设计仿真流程</h2>
      </div>
      <button type="button" class="pipeline-toggle" @click="togglePlay">
        {{ isPlaying ? '暂停轮播' : '继续轮播' }}
      </button>
    </div>

    <div class="pipeline-tabs" role="tablist">
      <button
        v-for="(stage, idx) in stages"
        :key="stage.id"
        type="button"
        role="tab"
        :aria-selected="activeIndex === idx"
        :class="['stage-tab', { active: activeIndex === idx }]"
        @click="selectStage(idx)"
      >
        <span class="stage-num">{{ stage.step }}</span>
        <span class="stage-name">{{ stage.title }}</span>
      </button>
    </div>

    <div class="pipeline-body">
      <div class="pipeline-plot">
        <canvas ref="canvasRef" />
      </div>

      <div class="pipeline-info">
        <div class="stage-badge">{{ currentStage.tool }}</div>
        <h3>{{ currentStage.step }}. {{ currentStage.title }}</h3>
        <p class="stage-desc">{{ currentStage.summary }}</p>

        <dl class="stage-metrics">
          <div v-for="m in currentStage.metrics" :key="m.label" class="metric-item">
            <dt>{{ m.label }}</dt>
            <dd>{{ m.value }}</dd>
          </div>
        </dl>
      </div>
    </div>
  </section>
</template>

<style scoped>
.photonics-pipeline {
  max-width: 1152px;
  margin: 40px auto 32px;
  padding: 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

.pipeline-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.pipeline-kicker {
  margin: 0 0 4px;
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
}

.pipeline-header h2 {
  margin: 0;
  border: none;
  padding: 0;
  font-size: 20px;
  font-weight: 600;
}

.pipeline-toggle {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 13px;
  cursor: pointer;
}

.pipeline-toggle:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.pipeline-tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 18px;
}

.stage-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s;
}

.stage-tab.active {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-text-1);
  font-weight: 600;
}

.stage-num {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-brand-1);
}

.pipeline-body {
  display: grid;
  grid-template-columns: 1.35fr 1fr;
  gap: 20px;
  align-items: stretch;
}

.pipeline-plot {
  min-height: 240px;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  overflow: hidden;
}

.pipeline-plot canvas {
  display: block;
  width: 100%;
  height: 240px;
}

.pipeline-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 16px 18px;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
}

.stage-badge {
  align-self: flex-start;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-brand-1);
  background: var(--vp-c-default-soft);
  margin-bottom: 10px;
}

.pipeline-info h3 {
  margin: 0 0 8px;
  font-size: 17px;
  font-weight: 600;
}

.stage-desc {
  margin: 0 0 16px;
  font-size: 14px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.stage-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin: 0;
}

.metric-item {
  padding: 10px;
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}

.metric-item dt {
  font-size: 11px;
  color: var(--vp-c-text-3);
  margin-bottom: 2px;
}

.metric-item dd {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-1);
}

@media (max-width: 900px) {
  .pipeline-tabs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .pipeline-body {
    grid-template-columns: 1fr;
  }
}
</style>