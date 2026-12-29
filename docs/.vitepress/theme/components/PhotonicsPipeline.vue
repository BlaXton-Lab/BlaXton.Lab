<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import RingDiagram from './RingDiagram.vue'
import { center, minGap, ringModel } from './ringModel'

const stages = [
  {
    name: '器件版图', view: 'GDSII · TOP VIEW', tool: 'GDSFACTORY · KLAYOUT',
    title: '在硅层上定义微环',
    intro: '两条直波导与微环共用 WG 1/0 图层。调整耦合间距，检查它是否满足教学 PDK 的最小间距要求。'
  },
  {
    name: '工艺截面', view: 'SECTION · A–A′', tool: 'LAYER MAP · PROCESS STACK',
    title: '沿耦合区切开版图',
    intro: '版图给出波导宽度与间距，工艺定义决定材料和刻蚀深度。选择下方材料层，查看它在截面中的位置。'
  },
  {
    name: '光场仿真', view: 'FIELD · TE₀', tool: 'MODE · FDTD',
    title: '光从哪个端口出来？',
    intro: '实际仿真需设置模式源、端口和边界条件，再扫波长提取复数 S 参数。这里用解析模型演示功率分配。'
  },
  {
    name: '紧凑模型', view: 'SPECTRUM · TE₀', tool: 'S-PARAMETERS · RING MODEL',
    title: '从谐振线形到光谱间距',
    intro: '建立模型时需要提取耦合、损耗和群折射率，并与仿真光谱对比。切换到宽带视图，看看半径如何影响谐振间距。'
  },
  {
    name: '流片前验证', view: 'CIRCUIT · REVIEW', tool: 'CIRCUIT · DRC · REVIEW',
    title: '核对光路与版图',
    intro: '将微环模型接入光路，检查选定波长的下载功率。最终版图还需按代工厂要求核对端口连接、工艺规则和交付文件。'
  }
]

const layers = [
  ['上包层', '二氧化硅覆盖硅芯并填充耦合间隙。'],
  ['硅芯层', '全刻蚀 220 nm，形成两段独立硅芯。'],
  ['埋氧层', '埋氧层（BOX）隔开硅芯与下方硅衬底。']
]

// 切换步骤时保留同一组设计参数。
const step = ref(0)
const radius = ref(10)
const gap = ref(200)
const offset = ref(0)
const wide = ref(false)
const layer = ref(1)
const stage = computed(() => stages[step.value])
const model = computed(() => ringModel(radius.value, gap.value))
const power = computed(() => model.value.power(offset.value))
const gapOK = computed(() => gap.value >= minGap)
const percent = (p: number) => (100 * p).toFixed(1) + '%'

// 首页卡片可以直接打开版图或光场。VitePress 负责滚动到对应锚点。
function openLinkedStep() {
  if (location.hash === '#ring-layout') step.value = 0
  if (location.hash === '#ring-field') step.value = 2
}

onMounted(() => {
  openLinkedStep()
  window.addEventListener('hashchange', openLinkedStep)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', openLinkedStep))

function selectStep(index: number) {
  step.value = index
  // 离开锚点指定的步骤后，允许再次点击同一张卡片。
  if (location.hash === '#ring-layout' || location.hash === '#ring-field') {
    history.replaceState(history.state, '', location.pathname + location.search)
  }
}

function reset() {
  radius.value = 10
  gap.value = 200
  offset.value = 0
  layer.value = 1
  wide.value = false
}
</script>

<template>
  <section id="ring-layout" class="photonics-pipeline" aria-label="集成光子设计流程">
    <header id="ring-field">
      <small>INTEGRATED PHOTONICS　/　DESIGN FLOW</small>
      <h2>从版图到流片</h2>
    </header>

    <nav aria-label="选择设计阶段">
      <button v-for="(item,i) in stages" :key="item.name" :aria-pressed="step === i" @click="selectStep(i)">
        <span>0{{ i+1 }}</span>{{ item.name }}
      </button>
    </nav>

    <div class="panel">
      <figure>
        <div class="row mono">
          <span>{{ stage.view }}</span>
          <button class="reset" @click="reset">↺ 重置参数</button>
        </div>
        <div class="drawing">
          <RingDiagram v-bind="{ step, radius, gap, offset, wide, layer, model }" />
        </div>
        <figcaption class="legend">
          <template v-if="step === 3">
            <span><i style="background:var(--blue)"/>直通端 {{ wide ? '' : percent(power.through) }}</span>
            <span><i style="background:var(--purple)"/>下载端 {{ wide ? '' : percent(power.drop) }}</span>
          </template>
          <span v-else-if="step === 0">WG 1/0 · 硅波导</span>
          <span v-else-if="step === 1">直波导　/　微环</span>
          <span v-else>λ = {{ (center+offset).toFixed(3) }} nm</span>
        </figcaption>
      </figure>

      <article>
        <small>0{{ step+1 }}　{{ stage.tool }}</small>
        <h3>{{ stage.title }}</h3>
        <p>{{ stage.intro }}</p>
        <div class="controls">
          <div v-if="step === 3" class="chips">
            <button v-for="(name,i) in ['局部谐振','宽带光谱']" :key="name" class="chip"
              :aria-pressed="wide === !!i" @click="wide = !!i">{{ name }}</button>
          </div>
          <label v-if="step === 0 || step === 3">
            <span class="row">微环半径 R <output>{{ radius.toFixed(1) }} µm</output></span>
            <input v-model.number="radius" type="range" min="6" max="14" step="0.5">
          </label>
          <label v-if="step === 0">
            <span class="row">耦合间距 Gap <output>{{ gap }} nm</output></span>
            <input v-model.number="gap" type="range" min="120" max="320" step="5">
          </label>
          <template v-if="step === 1">
            <div class="chips">
              <button v-for="(item,i) in layers" :key="item[0]" class="chip"
                :aria-pressed="layer === i" @click="layer = i">{{ item[0] }}</button>
            </div>
            <div class="metric">{{ layers[layer][1] }}</div>
          </template>
          <template v-if="step === 2">
            <label>
              <span class="row">输入波长 <output>{{ (center+offset).toFixed(3) }} nm</output></span>
              <input v-model.number="offset" type="range" min="-1" max="1" step="0.005">
            </label>
            <button class="chip" @click="offset = 0">回到谐振点</button>
          </template>
          <div v-if="step === 4" class="metric">
            示例间距检查　{{ gapOK ? '满足' : '未通过' }}<br>
            下载功率 ≥ 80%　{{ percent(power.drop) }} · {{ power.drop >= .8 ? '满足' : '未满足' }}<br>
            完整 DRC、连接核对、工艺角验证　待执行
          </div>
        </div>
        <div class="result" :class="{ warn: !gapOK && (step === 0 || step === 4) }" aria-live="polite">
          <template v-if="step === 0">最小间距 {{ minGap }} nm，{{ gapOK ? '当前间距符合示例规则。' : '还差 ' + (minGap-gap) + ' nm。' }}</template>
          <template v-else-if="step === 1">结合图层映射与工艺叠层，将二维版图转换为三维仿真结构。</template>
          <template v-else-if="step === 2">直通 {{ percent(power.through) }}　下载 {{ percent(power.drop) }}　损耗 {{ percent(power.loss) }}</template>
          <template v-else-if="step === 3">FSR ≈ {{ model.fsr.toFixed(2) }} nm　·　{{ wide ? '半径越大，谐振越密。' : 'λ = ' + (center+offset).toFixed(3) + ' nm' }}</template>
          <template v-else-if="!gapOK">请返回版图，将间距调至至少 {{ minGap }} nm。</template>
          <template v-else-if="power.drop < .8">检查输入波长是否对准谐振，并复核耦合间距。</template>
          <template v-else>两项示例条件满足，仍需使用代工厂规则完成签核。</template>
        </div>
        <div class="row bottom">
          <button :disabled="!step" @click="selectStep(step-1)">← 上一步</button>
          <button class="next" @click="selectStep((step+1) % stages.length)">{{ stages[step+1]?.name ? stages[step+1].name + '　→' : '返回版图 ↺' }}</button>
        </div>
      </article>
    </div>
    <footer>
      <span>R = {{ radius }} µm　·　Gap = {{ gap }} nm</span>
    </footer>
  </section>
</template>

<style scoped>
* {
  box-sizing: border-box;
}
.photonics-pipeline {
  --soft: #f6f8ff;
  --line: #dfe6f5;
  --muted: #586881;
  --blue: #435deb;
  --cyan: #068ba9;
  --purple: #7546e8;
  font-size: 15px;
  line-height: 1.7;
  color: var(--vp-c-text-1);
  max-width: 1280px;
  margin: 64px auto 40px;
  padding: 0 64px;
}
.row,nav,.legend {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
small,.mono {
  font: 600 12px/1.6 Consolas,monospace;
  letter-spacing: .1em;
  color: var(--blue);
}
h2,h3,p {
  margin: 0;
}
h2 {
  font-size: clamp(25px,3vw,34px);
  letter-spacing: -.025em;
  line-height: 1.4;
  margin: 6px 0;
}
p,footer,.legend {
  color: var(--muted);
}
button,input {
  font: inherit;
  cursor: pointer;
  accent-color: var(--blue);
}
button {
  border: 0;
  background: none;
  color: inherit;
  padding: 0;
}
button:focus-visible {
  outline: 2px solid var(--blue);
  outline-offset: 3px;
}
button:hover {
  color: var(--blue);
}
nav {
  margin: 20px 0 18px;
  gap: 0;
  border-bottom: 1px solid var(--line);
}
nav button {
  flex: 1;
  position: relative;
  padding: 14px 0;
  font-weight: 600;
  color: var(--muted);
}
nav span {
  font: 600 13px monospace;
  margin-right: 9px;
  color: #94a1bd;
}
nav button[aria-pressed=true],nav button[aria-pressed=true] span {
  color: var(--blue);
}
nav button[aria-pressed=true]:after {
  content: '';
  position: absolute;
  inset: auto 0 -1px;
  height: 3px;
  background: linear-gradient(90deg,#7546e8,#435deb,#21b9d5);
  border-radius: 5px;
}
.panel {
  border-radius: 22px;
  overflow: hidden;
  border: 1px solid var(--line);
  display: grid;
  grid-template-columns: 58% 42%;
  box-shadow: 0 12px 34px #435deb09;
}
figure {
  margin: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 22px 26px;
  background: radial-gradient(ellipse at 80% 24%,#21b9d515,transparent 63%),radial-gradient(ellipse at 23% 85%,#7546e811,transparent 60%),radial-gradient(#879bcb33 .9px,transparent 1px) 0 0/16px 16px,var(--soft);
}
.legend {
  justify-content: center;
  flex-wrap: wrap;
  font-size: 13px;
  gap: 18px;
}
.legend i {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 3px;
  margin-right: 6px;
}
article {
  padding: 30px 32px;
  display: flex;
  flex-direction: column;
  gap: 13px;
}
h3 {
  font-size: 23px;
  line-height: 1.4;
}
article p {
  min-height: 5.1em;
  text-wrap: pretty;
}
label {
  display: block;
  font-size: 14px;
}
output {
  color: var(--blue);
  font-weight: 650;
  font-variant-numeric: tabular-nums;
}
input {
  width: 100%;
  margin: 9px 0;
  display: block;
}
.controls {
  min-height: 108px;
}
.result {
  background: var(--soft);
  padding: 10px 13px;
  border-radius: 10px;
  font-size: 13px;
  border-left: 3px solid #21b9d5;
}
.warn {
  color: #b65511;
  border-color: #eb9a40;
}
.bottom {
  margin-top: auto;
  font-size: 14px;
}
.next {
  padding: 9px 16px;
  border-radius: 10px;
  color: white;
  background: linear-gradient(115deg,#435deb,#217be2);
  font-weight: 600;
}
.next:hover {
  color: white;
  filter: brightness(1.1);
}
footer {
  text-align: right;
  margin-top: 12px;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.reset {
  color: var(--blue);
}
.chip {
  border: 1px solid var(--line);
  background: var(--soft);
  padding: 6px 12px;
  border-radius: 9px;
  font-size: 13px;
}
.chip[aria-pressed=true] {
  border-color: var(--blue);
  color: var(--blue);
}
.chips {
  display: flex;
  gap: 7px;
  flex-wrap: wrap;
  margin: 9px 0;
}
.metric {
  font-size: 14px;
  line-height: 2;
}
@media (max-width: 959px) {
.photonics-pipeline {
  padding: 0 48px;
  margin: 48px auto 32px;
}
.panel {
  grid-template-columns: 1fr;
}
article {
  padding: 24px;
}
article p,.controls {
  min-height: 0;
}
nav {
  margin-top: 12px;
}
nav span {
  display: block;
  margin: 0;
}
nav button {
  font-size: 13px;
}
figure {
  padding: 16px 10px;
}
.legend {
  font-size: 12px;
  gap: 8px;
}
.mono,small {
  font-size: 11px;
}
.drawing {
  max-width: 620px;
  margin: auto;
  width: 100%;
}
}
h2,h3 {
  font-weight: 650;
}
button:disabled {
  visibility: hidden;
}
:global(.dark .photonics-pipeline) {
  --soft: #222734;
  --line: #343d54;
  --muted: #b4c0d4;
  --blue: #92aaff;
  --purple: #b199ff;
  --cyan: #53d5ef;
}
:global(.dark .photonics-pipeline .warn) {
  color: #ffc282;
}

@media (max-width: 639px) {
.photonics-pipeline {
  padding: 0 24px;
}
article {
  padding: 18px;
}
nav button {
  font-size: 12px;
}
nav button:last-child {
  flex: 1.25;
}
}
</style>
