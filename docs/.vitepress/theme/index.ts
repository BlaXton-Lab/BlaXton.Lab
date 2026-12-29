/// <reference types="vite/client" />

import { h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
import PhotonicsPipeline from './components/PhotonicsPipeline.vue'
import WaveguideHero from './components/WaveguideHero.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout() {
    const { frontmatter } = useData()
    return h(DefaultTheme.Layout, null, {
      'home-hero-image': () => h(WaveguideHero),
      // 自动插在首页 4 张 Feature 卡片之后、正文/关于之前
      'home-features-after': () =>
        frontmatter.value.layout === 'home' ? h(PhotonicsPipeline) : null
    })
  },
  enhanceApp({ app }) {
    // 全局注册，这样任意 .md 页面也能直接写 <PhotonicsPipeline />
    app.component('PhotonicsPipeline', PhotonicsPipeline)
  }
} satisfies Theme
