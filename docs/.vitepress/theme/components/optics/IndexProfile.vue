<script setup lang="ts">
import { computed, ref } from 'vue'
const props = defineProps<{ sliced?: boolean }>()
const pieces = ref(12)
const height = (x: number) => 100 * Math.exp(-((x - 0.5) ** 2) * 20)
const curve = Array.from({length: 161}, (_,i) => (i * 1.25) + ',' + (142 - height(i/160))).join(' ')
const stairs = computed(() => {
  const n = pieces.value
  return Array.from({length: n}, (_,i) => {
    const y = 142 - height((i+.5)/n)
    return (200*i/n)+','+y+' '+(200*(i+1)/n)+','+y
  }).join(' ')
})
</script>

<template>
  <figure class="opt-lab">
    <div class="lab-title">{{ sliced ? '多层近似 / TMM' : '03 / 折射率剖面' }}</div>
    <div class="lab-plot">
      <svg viewBox="0 0 540 213" role="img" :aria-label="sliced ? '按各层中点的折射率离散高斯分布' : '阶跃型与渐变型折射率剖面对照'">
        <g v-for="i in [0,1]" :key="i" :transform="'translate('+(40+i*264)+' 0)'">
          <path d="M0 24V155H211" stroke="currentColor" opacity=".46"/>
          <text x="-14" y="29">n</text>
          <text x="213" y="175">x</text>
          <path v-if="!sliced && i === 0" d="M0 142H55V42H145V142H200" stroke="var(--opt-blue)" stroke-width="3"/>
          <polyline v-else :points="curve" stroke="var(--opt-cyan)" stroke-width="3"/>
          <polyline v-if="sliced && i === 1" :points="stairs" stroke="var(--opt-violet)" stroke-width="2.4"/>
          <text x="100" y="191">{{ sliced ? (i ? '分层近似' : '连续分布') : (i ? '渐变型' : '阶跃型') }}</text>
        </g>
      </svg>
    </div>
    <label v-if="sliced">均匀薄层数 N <output>{{ pieces }}</output>
      <input v-model.number="pieces" type="range" min="4" max="64" step="2">
    </label>
    <figcaption>{{ sliced ? '紫线取每个小区间中点的折射率。增加层数可减小剖面的离散误差，还需检查传播常数是否收敛。' : '横轴沿芯层横向取样，纵轴为折射率。图中省略了纵轴零点，凸起高度表示折射率增量。' }}</figcaption>
  </figure>
</template>
