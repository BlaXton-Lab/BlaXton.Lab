<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { effectiveIndex, frequency, k0, profile, samples, solve } from './slab'

const {core, clad, initial} = samples[0]
const V = frequency(core, clad, initial)
const even = solve(V, 0)!
const odd = solve(V, 1)!
const length = 2*Math.PI/(k0*(effectiveIndex(core,clad,even.b)-effectiveIndex(core,clad,odd.b)))
const position = ref(0.25)
const map = ref<HTMLCanvasElement>()

// 两模振幅系数取 1 和 0.8。显示 |E_y|²，以 (1 + 0.8)² 为统一色标上限。
function intensity(x: number, z: number) {
  const a = profile(x, 0, even.u, even.w)
  const b = 0.8*profile(x, 1, odd.u, odd.w)
  return (a*a + b*b + 2*a*b*Math.cos(2*Math.PI*z)) / 3.24
}
const section = computed(() => Array.from({length: 201}, (_,i) => {
  const y = i/200
  return (423+112*intensity(2-4*y, position.value)).toFixed(2)+','+(20+192*y)
}).join(' '))

// 静态干涉图只计算一次，滑块移动时只重绘取样线和右边的截面。
onMounted(() => {
  const canvas = map.value!
  const ctx = canvas.getContext('2d')!
  const { width, height } = canvas
  const data = ctx.createImageData(width, height)
  const palette = [[20,28,69],[59,70,202],[36,163,238],[83,229,231],[250,253,245]]
  for (let y=0; y<height; y++) {
    for (let x=0; x<width; x++) {
      const t = Math.min(3.99999, Math.max(0,4*intensity(2-4*y/(height-1),x/(width-1))))
      const j = Math.floor(t)
      const p = (y*width+x)*4
      for (let c=0; c<3; c++) {
        data.data[p+c] = palette[j][c] + (t-j)*(palette[j+1][c]-palette[j][c])
      }
      data.data[p+3] = 255
    }
  }
  ctx.putImageData(data,0,0)
})
</script>

<template>
  <figure class="opt-lab">
    <span class="lab-title">03 / TE₀ + TE₁</span>
    <div class="lab-plot">
      <canvas ref="map" width="760" height="384" aria-label="一个拍长内，两种模式干涉使亮区先从上方移动到下方，再回到上方"></canvas>
      <svg viewBox="0 0 548 247" role="img" aria-label="移动取样线，右侧显示对应截面上的电场模平方">
        <path d="M20 68H400 M20 164H400" stroke="white" opacity=".52" stroke-dasharray="4 5"/>
        <line :x1="20+380*position" :x2="20+380*position" y1="20" y2="212" stroke="white" stroke-width="2"/>
        <path d="M423 20V212" stroke="var(--opt-line)"/>
        <polyline :points="section" stroke="var(--opt-blue)" stroke-width="3"/>
        <text x="25" y="236">0</text><text x="210" y="236">Lᵦ / 2</text>
        <text x="394" y="236">Lᵦ</text><text x="475" y="236">|Eᵧ|²</text>
      </svg>
    </div>
    <label>取样位置 z <output>{{ (position*length).toFixed(2) }} µm</output>
      <input v-model.number="position" type="range" min="0" max="1" step="0.01">
    </label>
    <figcaption>拍长 {{ length.toFixed(2) }} µm。横向虚线是芯层边界，白色竖线标出右图的取样位置。颜色越亮，电场模平方越大。</figcaption>
  </figure>
</template>

<style scoped>
.lab-plot { position: relative; }
canvas { position:absolute; left:3.65%; top:8.10%; width:69.34%; height:77.73%; }
svg { position:relative; }
</style>
