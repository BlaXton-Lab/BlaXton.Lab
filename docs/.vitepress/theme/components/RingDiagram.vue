<script setup lang="ts">
import { computed } from 'vue'
import { center, ringModel } from './ringModel'

const props = defineProps<{
  step: number
  radius: number
  gap: number
  offset: number
  wide: boolean
  layer: number
  model: ReturnType<typeof ringModel>
}>()

// 为了看清耦合区，示意图的间隙单独放大。
const ring = computed(() => 46 + props.radius * 2.9)
const bus = computed(() => 160 - ring.value - 12 - props.gap * 0.075)
const field = computed(() => props.step === 2)
const output = computed(() => props.model.power(props.offset))
const span = computed(() => props.wide ? 22 : 1)
const x = (offset: number) => 58 + 245 * (1 + offset / span.value)

// 只在光谱页计算曲线。两条曲线在同一组波长上取样。
const spectra = computed(() => {
  const through: string[] = []
  const drop: string[] = []
  const count = props.wide ? 6000 : 800
  for (let i = 0; i <= count; i++) {
    const offset = span.value * (2 * i / count - 1)
    const p = props.model.power(offset)
    const px = x(offset).toFixed(2)
    through.push(px + ',' + (264 - 220 * p.through).toFixed(2))
    drop.push(px + ',' + (264 - 220 * p.drop).toFixed(2))
  }
  return [through.join(' '), drop.join(' ')]
})
</script>

<template>
  <svg viewBox="0 0 580 325" aria-hidden="true" fill="none">
    <!-- 版图和光场共用几何结构 -->
    <g v-if="step === 0 || field">
      <defs>
        <linearGradient id="ring-layout-ink" gradientUnits="userSpaceOnUse" x1="180" x2="400">
          <stop stop-color="var(--purple)"/>
          <stop offset=".48" stop-color="var(--blue)"/>
          <stop offset="1" stop-color="var(--cyan)"/>
        </linearGradient>
      </defs>
      <g :stroke="field ? 'var(--line)' : 'var(--blue)'" stroke-width="12">
        <line x1="48" x2="532" :y1="bus" :y2="bus" />
        <line x1="48" x2="532" :y1="320-bus" :y2="320-bus" />
        <circle cx="290" cy="160" :r="ring" :stroke="field ? 'var(--line)' : 'url(#ring-layout-ink)'" />
      </g>
      <!-- 光路只定义一次，复用为发光底色与传播动画。 -->
      <g v-if="field">
        <defs>
          <g id="ring-light">
            <line x1="48" x2="290" :y1="bus" :y2="bus" />
            <line x1="290" x2="532" :y1="bus" :y2="bus" :opacity="Math.sqrt(output.through)" />
            <g :opacity="Math.sqrt(output.drop)">
              <circle cx="290" cy="160" :r="ring"/>
              <line x1="290" x2="48" :y1="320-bus" :y2="320-bus"/>
            </g>
          </g>
        </defs>
        <use href="#ring-light" stroke="url(#ring-layout-ink)" stroke-width="12" class="light-path"/>
        <use href="#ring-light" stroke="white" stroke-width="3" class="flow"/>
      </g>
      <g v-else>
        <path :d="'M290 ' + (bus-24) + ' V' + (185-ring)" stroke="var(--purple)" stroke-dasharray="4 4" stroke-width="2" />
        <text x="290" :y="bus-30">A</text>
        <text x="290" :y="204-ring">A′</text>
        <line x1="290" y1="160" :x2="290+ring*0.707" :y2="160+ring*0.707" stroke="currentColor" />
        <text x="290" y="161" dx="-12">R</text>
        <path :d="'M300 ' + (bus+9) + ' h76 l24 25'" stroke="var(--cyan)" />
        <text x="447" :y="bus+42">{{ gap }} nm</text>
      </g>
      <text x="48" :y="bus-18" text-anchor="start">IN →</text>
      <text x="532" :y="bus-18" text-anchor="end">THRU</text>
      <text x="48" :y="350-bus" text-anchor="start">DROP</text>
      <text v-if="!field" x="532" :y="350-bus" text-anchor="end">ADD</text>
    </g>

    <g v-else-if="step === 1">
      <rect x="32" y="50" width="516" height="150" fill="var(--cyan)" :opacity="layer === 0 ? .24 : .08" />
      <rect x="32" y="200" width="516" height="74" fill="var(--purple)" :opacity="layer === 2 ? .36 : .13" />
      <rect v-for="side in [-1,1]" :key="side" :x="220+side*(70+gap*.24)" y="136"
        width="140" height="64" fill="var(--blue)" :opacity="layer === 1 ? .94 : .42" />
      <text x="290" y="87">SiO₂</text>
      <text x="290" y="246">BOX</text>
      <text x="290" y="124">{{ gap }} nm</text>
      <path :d="'M'+(438+gap*.24)+' 136 h8 v64 h-8'" stroke="currentColor" />
      <text :x="442+gap*.24" y="124">220 nm</text>
    </g>

    <g v-else-if="step === 3">
      <g v-for="i in [0,1,2,3,4]" :key="i">
        <line x1="58" x2="548" :y1="264-i*55" :y2="264-i*55" stroke="var(--line)" />
        <text x="47" :y="269-i*55" text-anchor="end">{{ i*25 }}%</text>
        <text :x="58+i*122.5" y="289">{{ center+span*(i/2-1) }}</text>
      </g>
      <text x="303" y="319">λ (nm)</text>
      <polyline v-for="(points,i) in spectra" :key="i" :points="points" stroke-width="2.6"
        :stroke="i ? 'var(--purple)' : 'var(--blue)'" />
      <g v-if="wide">
        <path :d="'M303 128 v-12 m0 6 H'+x(model.fsr)+' m0 -6 v12'" stroke="var(--cyan)" stroke-width="2"/>
        <text :x="x(model.fsr/2)" y="110">FSR</text>
      </g>
      <g v-else>
        <line :x1="x(offset)" :x2="x(offset)" y1="44" y2="264" stroke="var(--cyan)" stroke-dasharray="4 5"/>
        <circle v-for="(p,i) in [output.through, output.drop]" :key="i"
          :cx="x(offset)" :cy="264 - 220*p" r="5" stroke="var(--vp-c-bg)" stroke-width="2"
          :fill="i ? 'var(--purple)' : 'var(--blue)'"/>
      </g>
    </g>

    <g v-else>
      <rect x="165" y="65" width="250" height="190" rx="16" fill="var(--blue)" opacity=".08"/>
      <path d="M104 102H476" stroke="var(--blue)" stroke-width="5"/>
      <path d="M104 218H476" stroke="var(--purple)" stroke-width="5"/>
      <circle cx="290" cy="160" r="49" stroke="var(--cyan)" stroke-width="5"/>
      <text x="62" y="108">光源</text><text x="519" y="108">直通监测</text>
      <text x="62" y="224">下载监测</text><text x="519" y="224">匹配终端</text>
    </g>
  </svg>
</template>

<style scoped>
svg { width: 100%; display: block; text-anchor: middle; stroke-linecap: round; stroke-linejoin: round; }
text { fill: var(--muted); font: 15px system-ui; }
.light-path { filter: drop-shadow(0 0 5px #258ceb66); }
.flow { stroke-dasharray: 8 42; animation: propagate 2s linear infinite; }
@keyframes propagate { to { stroke-dashoffset: -100; } }
@media (prefers-reduced-motion: reduce) { .flow { animation: none; } }
@media (max-width: 560px) { text { font-size: 18px; } }
</style>
