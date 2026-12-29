<template>
  <div class="waveguide">
    <svg viewBox="0 0 540 192" role="img" aria-label="TE₀ 基模沿条形波导传播，输出端呈单峰光斑">
      <defs>
        <linearGradient id="wg-glass" x2="0.8" y2="1">
          <stop stop-color="#7546e8" stop-opacity=".05"/>
          <stop offset="1" stop-color="#258ceb" stop-opacity=".22"/>
        </linearGradient>
        <linearGradient id="wg-beam">
          <stop stop-color="#7546e8"/>
          <stop offset=".55" stop-color="#435deb"/>
          <stop offset="1" stop-color="#21b9d5"/>
        </linearGradient>
        <radialGradient id="wg-spot">
          <stop stop-color="white"/>
          <stop offset=".2" stop-color="#abfcff"/>
          <stop offset=".42" stop-color="#21cde9"/>
          <stop offset=".69" stop-color="#435deb" stop-opacity=".8"/>
          <stop offset="1" stop-color="#7546e8" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="wg-pulse">
          <stop stop-color="white"/>
          <stop offset=".33" stop-color="#9afaff" stop-opacity=".9"/>
          <stop offset="1" stop-color="#52e2ff" stop-opacity="0"/>
        </radialGradient>
        <filter id="wg-blur" x="-50%" y="-100%" width="200%" height="300%">
          <feGaussianBlur stdDeviation="6"/>
        </filter>
        <clipPath id="wg-core">
          <path d="M78 24L418 109V117L78 32Z"/>
        </clipPath>
      </defs>

      <!-- 波导基底和硅芯 -->
      <g stroke="#7697ec" stroke-width="1" stroke-linejoin="round" fill="url(#wg-glass)">
        <path d="M30 88L206 15L506 90L330 163Z"/>
        <path d="M30 88V113L330 188V163Z"/>
        <path d="M330 163L506 90V115L330 188Z"/>
        <path d="M65 73L171 29V3L65 47Z"/>
        <path d="M65 47L171 3L471 78L365 122Z" fill="#718bea" fill-opacity=".19"/>
        <path d="M65 47V73L365 148V122Z" fill="#536beb" fill-opacity=".32"/>
        <path d="M365 122L471 78V104L365 148Z" fill="#314baf"/>
      </g>

      <!-- 常亮光束和沿波导轴线移动的高光 -->
      <g opacity=".78" stroke="url(#wg-beam)">
        <path d="M78 28L418 113" stroke-width="17" opacity=".85" filter="url(#wg-blur)"/>
        <path d="M78 28L418 113" stroke-width="4"/>
        <path d="M78 28L418 113" stroke="white" stroke-width="1.4"/>
      </g>
      <g clip-path="url(#wg-core)">
        <g transform="translate(78 28) rotate(14.036)">
          <ellipse class="pulse" rx="84" ry="5" fill="url(#wg-pulse)"/>
        </g>
      </g>

      <!-- TE₀ 单峰光斑，高光抵达时短暂增亮 -->
      <g transform="translate(418 113) skewY(-22.55)">
        <ellipse rx="59" ry="22" fill="url(#wg-spot)"/>
        <ellipse class="output-glow" rx="55" ry="19" fill="url(#wg-pulse)"/>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.waveguide {
  --cycle: 4.6s;
  position: absolute;
  inset: 0;
}

svg {
  width: 100%;
  height: 100%;
  display: block;
}

.pulse {
  animation: propagate var(--cycle) linear infinite;
}

.output-glow {
  animation: brighten var(--cycle) ease-in-out infinite;
}

@keyframes propagate {
  from { transform: translateX(-85px); }
  to { transform: translateX(435px); }
}

/* 波导长约 350 个 SVG 单位，高光中心在周期的 84% 到达端面。 */
@keyframes brighten {
  0%, 65%, 100% { opacity: 0; }
  84% { opacity: .6; }
}

@media (prefers-reduced-motion: reduce) {
  .pulse, .output-glow {
    animation: none;
    display: none;
  }
}
</style>

<style>
/* 保留背景光效的垂直过渡，裁掉超出首屏宽度的部分。 */
.VPHero:has(.waveguide) {
  overflow-x: clip;
}

/* 首页窄屏时给菜单按钮留出空间。 */
@media (max-width: 959px) {
  .Layout:has(.waveguide) .DocSearch-Button {
    width: auto;
  }
}

/* 只调整装有波导图的首页。图片脱离文档流，由左侧文字决定整行高度。 */
.VPHero.has-image:has(.waveguide) .image-container {
  width: 100%;
  height: 100%;
  transform: none;
}

@media (min-width: 960px) {
  .VPHero.has-image:has(.waveguide) .main {
    width: 50%;
    flex-grow: 0;
  }

  .VPHero.has-image:has(.waveguide) .image {
    position: relative;
    margin-left: 16px;
    min-height: 0;
  }

  .VPHero.has-image:has(.waveguide) .image-container {
    position: absolute;
    inset: 0;
  }
}

/* 窄屏将图移到按钮下方，取消默认图片的负边距。 */
@media (max-width: 959px) {
  .VPHero.has-image:has(.waveguide) .image {
    order: 3;
    width: min(100%, 540px);
    aspect-ratio: 2.5;
    margin: 32px auto 0;
  }
}
</style>
