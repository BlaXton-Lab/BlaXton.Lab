<script setup lang="ts">
import { computed, ref } from 'vue'
import { effectiveIndex, frequency, k0, profile, samples, solve } from './slab'

const sample = ref(0)
const thickness = ref(samples[0].initial)
const tm = ref(false)
const order = ref(0)
const view = ref(0)
const medium = computed(() => samples[sample.value])
const V = computed(() => frequency(medium.value.core, medium.value.clad, thickness.value))
const ratio = computed(() => tm.value ? (medium.value.core / medium.value.clad) ** 2 : 1)
const count = computed(() => Math.ceil(2 * V.value / Math.PI))
const solution = computed(() => solve(V.value, order.value, ratio.value)!)
const neff = computed(() => effectiveIndex(medium.value.core, medium.value.clad, solution.value.b))
const name = computed(() => tm.value ? 'TM' : 'TE')
const sub = '₀₁₂₃₄₅'
const colors = ['var(--opt-blue)', 'var(--opt-cyan)', 'var(--opt-violet)', '#be6a23', '#bf5187', '#478743']
const halfPi = Math.PI / 2

function changeThickness(n: number) {
  thickness.value = n
  // 高阶模截止时回到还存在的最高阶。
  order.value = Math.min(order.value, count.value - 1)
}
function preset(i: number) {
  sample.value = i
  order.value = 0
  changeThickness(samples[i].initial)
}

function curve(points: number, fn: (fraction: number) => number[]) {
  return Array.from({ length: points+1 }, (_,i) =>
    fn(i/points).map(v => v.toFixed(3)).join(',')).join(' ')
}

const field = computed(() => {
  const {u, w} = solution.value
  return curve(480, f => [34+480*f, 123-88*profile(4*f-2,order.value,u,w)])
})

// 用同一比例绘制 u 和 w，圆弧半径对应 V。每个模阶只画正切函数的物理解支。
const scale = computed(() => 186 / V.value)
const branches = computed(() => Array.from({length: count.value}, (_,m) => {
  const start = m * halfPi
  let lo = start
  let hi = Math.min(start+halfPi, V.value)
  const rhs = (u: number) => u*Math.tan(u-start) / ratio.value
  for (let i=0; i<40; i++) {
    const u = (lo+hi)/2
    if (rhs(u) < V.value) lo = u
    else hi = u
  }
  return curve(120, f => {
    const u = start+(lo-start)*f
    return [163+scale.value*u, 216-scale.value*rhs(u)]
  })
}))

// 色散曲线只在切换材料或偏振时重新求根。横轴从 0 到 8。
const dispersion = computed(() => colors.map((_,m) => curve(120, f => {
  const v = m*halfPi + (8-m*halfPi)*f
  return [48+58*v, 216-182*(solve(v,m,ratio.value)?.b ?? 0)]
})))
</script>

<template>
  <figure class="opt-lab mode-lab">
    <div class="lab-row">
      <span class="lab-title">02 / 平板模式求解</span>
      <div class="lab-options" role="group" aria-label="图形类型">
        <button v-for="(label,i) in ['横向场','图解求根','色散曲线']" :key="label"
          :aria-pressed="view === i" @click="view = i">{{ label }}</button>
      </div>
    </div>
    <div class="lab-plot">
      <svg viewBox="0 0 548 266" role="img" :aria-label="name + sub[order] + [' 横向场分布',' 本征方程交点',' 归一化色散曲线'][view]">
        <g v-if="view === 0">
          <rect x="154" width="240" height="222" fill="var(--opt-blue)" opacity=".08"/>
          <path d="M154 0V222M394 0V222" stroke="var(--opt-blue)" stroke-dasharray="4 5"/>
          <path d="M34 123H514M274 21V222" stroke="currentColor" opacity=".4"/>
          <text x="31" y="24">{{ tm ? 'Hᵧ' : 'Eᵧ' }}</text>
          <text x="94" y="206">包层</text>
          <text x="454" y="206">包层</text>
          <path :d="'M34 123L'+field+'L514 123Z'" :fill="colors[order]" opacity=".14"/>
          <polyline :points="field" :stroke="colors[order]" stroke-width="3.2"/>
          <text v-for="i in [-2,-1,0,1,2]" :key="i" :x="274+i*120" y="247">{{ i }}</text>
          <text x="518" y="99">x/a</text>
        </g>
        <g v-else-if="view === 1">
          <path d="M163 22V216H365" stroke="currentColor" opacity=".6"/>
          <path d="M163 30 A186 186 0 0 1 349 216" stroke="var(--opt-cyan)" stroke-width="3"/>
          <polyline v-for="(pts,m) in branches" :key="m" :points="pts"
            stroke="var(--opt-violet)" :stroke-opacity="m === order ? 1 : .35" stroke-width="2.6"/>
          <circle :cx="163+scale*solution.u" :cy="216-scale*solution.w" r="6" fill="var(--opt-blue)" stroke="var(--vp-c-bg)" stroke-width="2"/>
          <text x="146" y="29">w</text><text x="372" y="223">u</text>
          <text x="150" y="236">0</text><text x="349" y="240">V</text>
          <text x="80" y="122">u = {{ solution.u.toFixed(3) }}</text>
          <text x="80" y="150">w = {{ solution.w.toFixed(3) }}</text>
          <text x="446" y="135">{{ name }}{{ sub[order] }}</text>
        </g>
        <g v-else>
          <path d="M48 34H512M48 125H512M48 216H512" stroke="var(--opt-line)"/>
          <path d="M48 23V216H522" stroke="currentColor" opacity=".5"/>
          <text x="22" y="24">b</text><text x="26" y="49">1</text>
          <text x="25" y="131">0.5</text><text x="523" y="241">V</text>
          <text v-for="(label,i) in ['0','π/2','π','3π/2','2π']" :key="label" :x="48+58*i*halfPi" y="241">{{ label }}</text>
          <polyline v-for="(pts,m) in dispersion" :key="m" :points="pts" :stroke="colors[m]"
            :stroke-width="m === order ? 3.3 : 2" :opacity="m === order ? 1 : .5"/>
          <line :x1="48+58*V" :x2="48+58*V" y1="30" y2="216" stroke="currentColor" stroke-dasharray="4 5"/>
          <circle :cx="48+58*V" :cy="216-182*solution.b" r="6" :fill="colors[order]" stroke="var(--vp-c-bg)" stroke-width="2"/>
        </g>
      </svg>
    </div>
    <div class="lab-row">
      <div class="lab-options" role="group" aria-label="材料组合">
        <button v-for="(p,i) in samples" :key="p.label" :aria-pressed="sample===i" @click="preset(i)">{{ p.label }}</button>
      </div>
      <div class="lab-options" role="group" aria-label="偏振">
        <button :aria-pressed="!tm" @click="tm = false">TE</button>
        <button :aria-pressed="tm" @click="tm = true">TM</button>
      </div>
    </div>
    <label>芯层全厚度 d <output>{{ thickness }} nm</output>
      <input :value="thickness" type="range" min="100" :max="medium.max" step="10"
        @input="changeThickness(($event.target as HTMLInputElement).valueAsNumber)">
    </label>
    <div class="lab-options" role="group" aria-label="可选导模">
      <button v-for="i in count" :key="i" :aria-pressed="order===i-1" @click="order=i-1">{{ name }}{{ sub[i-1] }}</button>
    </div>
    <div class="lab-stats" aria-live="polite">
      <span>V<strong>{{ V.toFixed(3) }}</strong></span>
      <span>b<strong>{{ solution.b.toFixed(4) }}</strong></span>
      <span>n<sub>eff</sub><strong>{{ neff.toFixed(5) }}</strong></span>
      <span>β / µm⁻¹<strong>{{ (k0*neff).toFixed(4) }}</strong></span>
    </div>
    <figcaption>
      λ₀ = 1.55 µm，n₁ = {{ medium.core }}，n₂ = n₃ = {{ medium.clad }}。
      <template v-if="view===0">曲线是带正负号的归一化场。两条虚线之间为芯层，横坐标按半厚度缩放。</template>
      <template v-else-if="view===1">青色圆弧和紫色分支的交点给出允许解。实心点对应当前模阶。</template>
      <template v-else>虚线标出当前 V，交点数等于该偏振的导模数。曲线从左到右依次起于各阶截止点。</template>
    </figcaption>
  </figure>
</template>

<style scoped>
label { margin: 14px 0 9px; }
</style>
