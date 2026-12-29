<script setup lang="ts">
import { ref } from 'vue'
const method = ref(0)
const choices = [
  ['马卡梯里法', '保留芯区和四个侧区，斜线表示近似忽略的角区。若场延伸到角落，近似误差可能很大。'],
  ['等效折射率法', '先沿竖直方向求中心列和两侧列的平板模式，再用得到的局部有效折射率沿水平方向求解。'],
  ['有限差分法', '将截面离散成网格，在界面附近加密。图中五点示意二阶差分的邻点关系，实际全矢量离散还需处理各分量的位置与介质跃变。']
]
</script>

<template>
  <figure class="opt-lab">
    <div class="lab-options" role="group" aria-label="选择矩形波导分析方法">
      <button v-for="(c,i) in choices" :key="i" :aria-pressed="method===i" @click="method=i">{{ c[0] }}</button>
    </div>
    <div class="lab-plot">
      <svg viewBox="0 0 540 250" role="img" :aria-label="choices[method][0]+'示意图'">
        <defs>
          <pattern id="strip-hatch" patternUnits="userSpaceOnUse" width="9" height="9">
            <path d="M0 9L9 0" stroke="var(--opt-violet)" opacity=".43"/>
          </pattern>
        </defs>
        <rect x="47" y="24" width="446" height="202" rx="3" fill="var(--opt-blue)" opacity=".05"/>
        <rect x="178" y="82" width="184" height="86" stroke="var(--opt-blue)" fill="var(--opt-blue)" fill-opacity=".28" stroke-width="2"/>
        <g v-if="method===0">
          <path d="M178 24V226M362 24V226M47 82H493M47 168H493" stroke="var(--opt-blue)" stroke-dasharray="5 4"/>
          <path d="M47 24h131v58H47Z M362 24h131v58H362Z M47 168h131v58H47Z M362 168h131v58H362Z" fill="url(#strip-hatch)"/>
          <text x="270" y="131">芯区</text>
          <text v-for="x in [110,430]" :key="x" :x="x" y="131">侧区</text>
        </g>
        <g v-else-if="method===1">
          <path d="M178 24V226M362 24V226" stroke="var(--opt-blue)" stroke-dasharray="4 4"/>
          <path v-for="x in [111,270,429]" :key="x" :transform="'translate('+x+' 0)'"
            d="M0 42V164M-6 155L0 164L6 155" stroke="var(--opt-violet)" stroke-width="3"/>
          <path d="M78 203H462M452 197L462 203L452 209" stroke="var(--opt-cyan)" stroke-width="3"/>
          <text x="249" y="58">①</text><text x="121" y="194">②</text>
        </g>
        <g v-else>
          <g stroke="var(--opt-blue)" opacity=".38">
            <path v-for="x in [47,87,127,153,168,178,188,204,224,247,270,293,316,336,352,362,372,387,413,453,493]" :key="'x'+x" :d="'M'+x+' 24V226'"/>
            <path v-for="y in [24,48,64,74,82,90,102,125,148,160,168,176,186,202,226]" :key="'y'+y" :d="'M47 '+y+' H493'"/>
          </g>
          <path d="M247 125H293M270 102V148" stroke="var(--opt-violet)" stroke-width="3"/>
          <circle v-for="[x,y] in [[247,125],[270,125],[293,125],[270,102],[270,148]]" :key="x+'-'+y" :cx="x" :cy="y" r="5" fill="var(--opt-violet)"/>
        </g>
      </svg>
    </div>
    <figcaption aria-live="polite">{{ choices[method][1] }}</figcaption>
  </figure>
</template>
