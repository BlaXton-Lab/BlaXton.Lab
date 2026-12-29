<script setup lang="ts">
import { computed, ref } from 'vue'

// 每块硅芯用「左坐标、宽度、高度、底部偏移」描述，同一组尺寸生成透视图和正面截面。
interface Shape {
  name: string
  en: string
  note: string
  blocks: [number, number, number, number][]
}
const shapes: Shape[] = [
  { name: '平板', en: 'SLAB', blocks: [[0, 208, 29, 0]],
    note: '薄膜横向延伸。垂直方向有折射率台阶，沿膜面横向移动则看不到边界。' },
  { name: '条形', en: 'STRIP', blocks: [[64, 80, 44, 0]],
    note: '将两侧芯层刻到底，留下独立的芯条。光场在高度和宽度方向都受到限制。' },
  { name: '脊形', en: 'RIB', blocks: [[0, 208, 16, 0], [64, 80, 28, 16]],
    note: '只刻掉部分芯层。脊下和两侧薄膜的局部有效折射率不同，因而能形成横向约束。' },
  { name: '槽型', en: 'SLOT', blocks: [[40, 54, 44, 0], [114, 54, 44, 0]],
    note: '两条高折射率导轨之间留一道窄缝。电场垂直槽壁时，低折射率槽内的法向电场可以增强。' },
  { name: '埋入式', en: 'BURIED', blocks: [[66, 76, 34, 11]],
    note: '芯区四周都被包层包围。埋入式描述包覆方式，芯区仍可以是矩形，也可以由扩散形成渐变轮廓。' }
]
const index = ref(1)
const shape = computed(() => shapes[index.value])
</script>

<template>
  <figure class="opt-lab">
    <div class="lab-row">
      <span class="lab-title">01 / {{ shape.en }}</span>
      <div class="lab-options" role="group" aria-label="选择波导结构">
        <button v-for="(item,i) in shapes" :key="item.en" :aria-pressed="index === i"
          @click="index = i">{{ item.name }}</button>
      </div>
    </div>
    <div class="lab-plot">
      <svg viewBox="0 0 580 235" role="img" :aria-label="shape.name + '波导立体图和端面图'">
        <defs>
          <linearGradient id="atlas-top" x2="1" y2=".35">
            <stop stop-color="#946af5"/>
            <stop offset="1" stop-color="#47bce8"/>
          </linearGradient>
        </defs>
        <g transform="translate(24 150)" stroke="#6994dc" stroke-width="1">
          <path d="M0 0L86 -62H294L208 0Z" fill="#79c4ff" fill-opacity=".28"/>
          <path d="M0 0H208V26H0Z" fill="#6598ef" fill-opacity=".22"/>
          <path d="M208 0L294 -62V-36L208 26Z" fill="#5289de" fill-opacity=".36"/>
          <g v-for="[x,w,h,b] in shape.blocks" :key="x" :transform="'translate('+x+' '+(-b-h)+')'" stroke="#465fc6">
            <path :d="'M0 0l86 -62h'+w+'l-86 62Z'" fill="url(#atlas-top)"/>
            <path :transform="'translate('+w+' 0)'" :d="'M0 0l86 -62v'+h+'l-86 62Z'" fill="#4262c5"/>
            <rect :width="w" :height="h" fill="#587af1"/>
          </g>
          <g v-if="index === 4" fill="#66cfff" fill-opacity=".18">
            <path d="M0 -64L86 -126H294L208 -64Z"/>
            <path d="M0 -64H208V0H0Z"/>
            <path d="M208 0L294 -62V-126L208 -64Z"/>
          </g>
        </g>
        <path d="M343 50V181" stroke="var(--opt-line)" stroke-dasharray="4 5"/>
        <g transform="translate(370 139) scale(.89)">
          <rect width="208" height="26" fill="#6598ef" fill-opacity=".25" stroke="#6994dc"/>
          <rect v-if="index === 4" y="-64" width="208" height="64" fill="#66cfff" fill-opacity=".18" stroke="#6994dc"/>
          <rect v-for="[x,w,h,b] in shape.blocks" :key="x" :x="x" :y="-b-h" :width="w" :height="h" fill="#587af1"/>
        </g>
        <text x="166" y="212">立体结构</text>
        <text x="462" y="212">横截面</text>
      </svg>
    </div>
    <figcaption aria-live="polite"><strong>{{ shape.name }}波导</strong>　{{ shape.note }}</figcaption>
  </figure>
</template>
