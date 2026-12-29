
import { defineConfig } from 'vitepress'

export default defineConfig({
    title: 'BlaXton.Lab',
    description: '光子集成知识与科研管理共享平台',
    base: '/BlaXton.Lab/',

    lang: 'zh-CN',
    // Windows 上复制课件时可能短暂锁文件。文档热更新无需监听 PPT 和构建产物。
    vite: {
        server: {
            watch: {
                ignored: ['**/.vitepress/dist/**', '**/.vitepress/.temp/**', '**/public/ppt/*.pptx']
            }
        }
    },
    markdown: {
        math: true
    },

    // favicon图标
    head: [['link', { rel: 'icon', type: 'image/png', href: '/BlaXton.Lab/favicon.png' }]],

    themeConfig: {
        // 顶部导航栏
        nav: [
            { text: '首页', link: '/' },
            { text: '波导光学基础', link: '/waveguide-optics/' },
            { text: '仿真软件学习', link: '/simulation-software/' },
            { text: '器件仿真案例', link: '/simulation-cases/' },
            { text: '版图设计', link: '/layout/' }
        ],

        // 每个部分的左侧导航栏
        sidebar: {
            // 波导光学基础
            '/waveguide-optics/': [
                {
                    text: '波导光学基础',
                    items: [
                        { text: '光波导概述', link: '/waveguide-optics/waveguide-introduction.md' },
                        { text: '模式理论', link: '/waveguide-optics/mode-theory.md' },
                        { text: '耦合模理论', link: '/waveguide-optics/coupled-mode-theory.md' },
                        { text: '无源器件原理', link: '/waveguide-optics/passive-devices.md' },
                        { text: '有源器件原理', link: '/waveguide-optics/active-devices.md' },
                        { text: '集成光芯片流片工艺', link: '/waveguide-optics/manufacturing.md' }
                    ]
                }
            ],

            // 仿真软件学习
            '/simulation-software/': [
                {
                    text: '仿真软件学习',
                    items: [
                        { text: '集成光子学仿真软件概述', link: '/simulation-software/software-introduction.md' },
                        { text: 'Lumerical之MODE软件', link: '/simulation-software/mode.md' },
                        { text: 'Lumerical之FDTD软件', link: '/simulation-software/fdtd.md' },
                        { text: 'Lumerical之CHARGE软件', link: '/simulation-software/charge.md' },
                        { text: 'Lumerical之HEAT软件', link: '/simulation-software/heat.md' },
                        { text: 'Lumerical之INTERCONNECT软件', link: '/simulation-software/interconnect.md' },
                        { text: '仿真自动化之Lumerical Scripting', link: '/simulation-software/lumerical-scripting.md' },
                        { text: '仿真自动化之Python', link: '/simulation-software/automation-python.md' },
                        { text: '仿真自动化之MATLAB', link: '/simulation-software/automation-matlab.md' }
                    ]
                }
            ],

            // 器件仿真案例
            '/simulation-cases/': [
                {
                    text: '器件仿真案例',
                    items: [
                        { text: '定向耦合器', link: '/simulation-cases/directional-coupler' },
                        { text: 'MZI 干涉仪', link: '/simulation-cases/mzi' },
                        { text: '微环谐振器', link: '/simulation-cases/microring' },
                        { text: '马赫-曾德尔调制器', link: '/simulation-cases/mzm' },
                        { text: '薄膜铌酸锂器件', link: '/simulation-cases/lnoi' },
                        { text: '计算重建光谱仪', link: '/simulation-cases/spectrometer' }
                    ]
                }
            ],

            // 版图设计
            '/layout/': [
                {
                    text: '版图设计',
                    items: [
                        { text: '版图设计基础', link: '/layout/basics' },
                        { text: '波导与弯曲结构', link: '/layout/waveguides' },
                        { text: '器件版图设计', link: '/layout/devices' },
                        { text: 'GDSII 文件', link: '/layout/gdsii' },
                        { text: 'DRC 与版图验证', link: '/layout/drc' }
                    ]
                }
            ]
        },

        // 搜索框设置
        search: {
            provider: 'local',
            options: {
                // 1. 默认开启详细视图（显示正文片段上下文，找公式/器件参数时更直观）
                detailedView: true,

                // 2. 全中文化界面文案
                translations: {
                    button: {
                        buttonText: '搜索文档',
                        buttonAriaLabel: '搜索文档'
                    },
                    modal: {
                        displayDetails: '显示详细列表',
                        resetButtonTitle: '清除查询条件',
                        backButtonTitle: '关闭搜索',
                        noResultsText: '无法找到相关结果',
                        footer: {
                            selectText: '选择',
                            selectKeyAriaLabel: '回车键',
                            navigateText: '切换',
                            navigateUpKeyAriaLabel: '上方向键',
                            navigateDownKeyAriaLabel: '下方向键',
                            closeText: '关闭',
                            closeKeyAriaLabel: 'ESC 键'
                        }
                    }
                }
            }
        },

        // 页面底部
        footer: {
            message: '构建工程知识体系，探索光子集成技术。',
            copyright: 'Copyright © 2026 BlaXton.Lab'
        },
        
        // 社交媒体板块
        socialLinks: [
          { icon: 'github', link: 'https://github.com/BlaXton-Lab' },
          { icon: 'bilibili', link: 'https://space.bilibili.com/515070799?spm_id_from=333.1007.0.0' }
        ]
    }
})
