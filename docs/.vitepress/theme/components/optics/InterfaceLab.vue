<script setup lang="ts">
import { computed, ref } from 'vue'

const angle = ref(55)
const outside = ref(1)
const core = 1.5
const rad = Math.PI / 180
const critical = computed(() => Math.asin(outside.value / core) / rad)
const tir = computed(() => angle.value > critical.value)
const theta = computed(() => angle.value * rad)
const transmitted = computed(() => Math.asin(Math.min(1, core * Math.sin(theta.value) / outside.value)))

// 非磁性、无吸收介质的 TE 菲涅耳功率反射率。
const reflection = computed(() => {
  if (tir.value) return 1
  const p = core * Math.cos(theta.value)
  const q = outside.value * Math.cos(transmitted.value)
  return ((p - q) / (p + q)) ** 2
})
// 限制每条射线的终点在图框内，法线沿竖直方向。
function ray(t: number, sx: number, sy: number) {
  const length = Math.min(239 / Math.sin(t), 107 / Math.cos(t))
  return { x: 270 + sx * length * Math.sin(t), y: 136 + sy * length * Math.cos(t) }
}
const start = computed(() => ray(theta.value, -1, 1))
const end = computed(() => ray(theta.value, 1, 1))
const out = computed(() => ray(transmitted.value, 1, -1))
const decay = computed(() => 1 / (2 * Math.PI * Math.sqrt((core * Math.sin(theta.value)) ** 2 - outside.value ** 2)))
</script>

<template>
  <figure class="opt-lab">
    <div class="lab-row">
      <span class="lab-title">02 / 全反射</span>
      <div class="lab-options" role="group" aria-label="外侧折射率">
        <button v-for="n in [1, 1.45]" :key="n" :aria-pressed="outside === n"
          @click="outside = n">外侧 n = {{ n.toFixed(2) }}</button>
      </div>
    </div>
    <div class="lab-plot">
      <svg viewBox="0 0 540 270" role="img" :aria-label="tir ? '发生全反射，外侧是倏逝场' : '光在界面发生反射和折射'">
        <defs>
          <linearGradient id="evanescent-tail" x2="0" y2="1">
            <stop stop-color="#21b9d5" stop-opacity="0"/>
            <stop offset=".72" stop-color="#21b9d5" stop-opacity=".18"/>
            <stop offset="1" stop-color="#21b9d5" stop-opacity=".72"/>
          </linearGradient>
          <marker id="incident-tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto">
            <path d="M0 0L10 5L0 10Z" fill="var(--opt-blue)"/>
          </marker>
        </defs>
        <rect y="136" width="540" height="134" fill="var(--opt-blue)" opacity=".08"/>
        <rect v-if="tir" x="143" width="254" :height="Math.min(110,130*decay)"
          :y="136-Math.min(110,130*decay)" fill="url(#evanescent-tail)"/>
        <path d="M0 136H540" stroke="var(--opt-blue)" opacity=".5"/>
        <path d="M270 13V257" stroke="currentColor" opacity=".5" stroke-dasharray="5 6"/>
        <text x="65" y="26">n = {{ outside.toFixed(2) }}</text>
        <text x="65" y="262">n = 1.50</text>
        <path :d="'M270 181 A45 45 0 0 1 '+(270-45*Math.sin(theta))+' '+(136+45*Math.cos(theta))"
          stroke="var(--opt-blue)" stroke-width="1.8"/>
        <text :x="270-69*Math.sin(theta/2)" :y="141+69*Math.cos(theta/2)">θ</text>
        <g stroke-width="4">
          <path :d="'M'+start.x+' '+start.y+' L'+((270+start.x)/2)+' '+((136+start.y)/2)+' L270 136'"
            stroke="var(--opt-blue)" marker-mid="url(#incident-tip)"/>
          <line x1="270" y1="136" :x2="end.x" :y2="end.y" stroke="var(--opt-violet)" :opacity=".28+.72*Math.sqrt(reflection)"/>
          <line v-if="!tir" x1="270" y1="136" :x2="out.x" :y2="out.y" stroke="var(--opt-cyan)"/>
        </g>
        <circle cx="270" cy="136" r="5" fill="var(--opt-blue)"/>
      </svg>
    </div>
    <label><span>入射角 θ（相对法线）</span><output>{{ angle }}°</output>
      <input v-model.number="angle" type="range" min="15" max="86" step="1">
    </label>
    <div class="lab-stats" aria-live="polite">
      <span>临界角<strong>{{ critical.toFixed(2) }}°</strong></span>
      <span>TE 反射率<strong>{{ (reflection*100).toFixed(1) }}%</strong></span>
      <span>{{ tir ? '场穿透深度' : '折射角' }}<strong>{{ tir ? decay.toFixed(3)+' λ₀' : (transmitted/rad).toFixed(2)+'°' }}</strong></span>
      <span>界面状态<strong>{{ tir ? '全反射' : '部分反射' }}</strong></span>
    </div>
    <figcaption>蓝线入射，紫线反射。青色射线表示折射，贴近界面的青色渐变表示倏逝场。线条亮度和渐变范围仅作示意。</figcaption>
  </figure>
</template>
