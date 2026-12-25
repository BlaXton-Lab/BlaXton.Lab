
import { defineConfig } from 'vitepress'

export default defineConfig({
    title: 'BlaXton.Lab',
    description: '光子集成知识与科研管理共享平台',
    base: '/BlaXton.Lab/',

    lang: 'zh-CN',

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
                        { text: '波导模式理论', link: '/waveguide-optics/modes' },
                        { text: '耦合模理论', link: '/waveguide-optics/coupled-mode' }
                    ]
                }
            ],

            // 仿真软件学习
            '/simulation-software/': [
                {
                    text: '仿真软件学习',
                    items: [
                        { text: 'Lumerical MODE', link: '/simulation-software/mode' },
                        { text: 'Lumerical FDTD', link: '/simulation-software/fdtd' },
                        { text: 'Lumerical CHARGE', link: '/simulation-software/charge' },
                        { text: 'Lumerical HEAT', link: '/simulation-software/heat' },
                        { text: 'Lumerical INTERCONNECT', link: '/simulation-software/interconnect' },
                        { text: 'MATLAB 与 Python', link: '/simulation-software/matlab-python' }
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

        // 搜索
        search: {
            provider: 'local'
        },

        // 页面底部
        footer: {
            message: '构建工程知识体系，探索光子集成技术。',
            copyright: 'Copyright © 2026 BlaXton.Lab'
        },
        
        // 社交媒体板块
        socialLinks: [
          {
            icon: 'github',
            link: 'https://github.com/BlaXton-Lab'
          }
        ]
    }
})
