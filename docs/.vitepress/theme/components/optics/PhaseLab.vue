<script setup lang="ts">
import { computed, ref } from 'vue'
import { samples, k0, solve, frequency, effectiveIndex } from './slab'

const { core, clad, initial } = samples[0]
const V = frequency(core, clad, initial)
const rad = Math.PI / 180
const angles = [0,1,2].map(m => {
  const { b } = solve(V, m)!
  return Math.asin(effectiveIndex(core, clad, b) / core) / rad
})
const angle = ref(70)
const t = computed(() => angle.value * rad)
const phase = computed(() => {
  const h = k0 * core * Math.cos(t.value)
  const gamma = k0 * Math.sqrt((core * Math.sin(t.value)) ** 2 - clad ** 2)
  const reflection = 2 * Math.atan2(gamma, h)
  return (2*h*initial/1000 - 2*reflection) / (2*Math.PI)
})
const nearest = computed(() => Math.round(phase.value))
const matched = computed(() => Math.abs(phase.value - nearest.value) < 0.0001)
const rotation = computed(() => -360 * phase.value)
// 保持横向往返的投影宽度不变，随入射角缩放示意图。
const half = computed(() => 72 / Math.tan(t.value))
</script>

<template>
  <figure class="opt-lab">
    <div class="lab-row">
      <span class="lab-title">01 / 往返相位</span>
      <div class="lab-options" role="group" aria-label="跳到相位闭合的角度">
        <button v-for="(v,m) in angles" :key="m" :aria-pressed="matched && nearest === m"
          @click="angle = v">TE{{ '₀₁₂'[m] }}</button>
      </div>
    </div>
    <div class="lab-plot">
      <svg viewBox="0 0 540 222" role="img" aria-label="左侧为芯内一次横向往返，右侧相位指针转到零点时闭合">
        <rect x="18" :y="100-half" width="322" :height="2*half" fill="var(--opt-blue)" opacity=".12"/>
        <path :d="'M18 '+(100-half)+'h322 M18 '+(100+half)+'h322'" stroke="var(--opt-blue)"/>
        <path :d="'M35 '+(100+half)+'l144 '+(-2*half)+'l144 '+(2*half)" stroke="var(--opt-cyan)" stroke-width="3.5"/>
        <path d="M179 31V167" stroke="currentColor" opacity=".45" stroke-dasharray="4 5"/>
        <path :d="'M179 '+(137-half)+' A37 37 0 0 1 '+(179-37*Math.sin(t))+' '+(100-half+37*Math.cos(t))" stroke="var(--opt-violet)" stroke-width="2"/>
        <text x="155" :y="120-half">θ</text>
        <g transform="translate(439 100)">
          <circle r="62" stroke="var(--opt-blue)" stroke-opacity=".22" stroke-width="8"/>
          <path d="M0 0H62" stroke="var(--opt-cyan)" stroke-dasharray="3 4" stroke-width="2"/>
          <circle cx="62" r="6" fill="var(--opt-cyan)"/>
          <g :transform="'rotate('+rotation+')'">
            <path d="M0 0H58M49 -6L58 0L49 6" stroke="var(--opt-violet)" stroke-width="4"/>
          </g>
          <circle r="5" fill="var(--opt-violet)"/>
        </g>
        <text x="179" y="202">横向往返</text>
        <text x="439" y="202">相位余量</text>
      </svg>
    </div>
    <label>入射角 θ <output>{{ angle.toFixed(3) }}°</output>
      <input v-model.number="angle" type="range" min="63" max="85" step="0.01">
    </label>
    <figcaption aria-live="polite">
      <strong>Φ / 2π = {{ Math.abs(phase) < 1e-8 ? '0.000' : phase.toFixed(3) }}</strong>　
      {{ matched ? '指针指向青色零点，满足第 ' + nearest + ' 阶相位条件。' : '两面均全反射，但往返相位仍有偏差。点上方模阶可对准零点。' }}
    </figcaption>
  </figure>
</template>
