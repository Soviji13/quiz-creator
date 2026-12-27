import { defineConfig } from 'vitepress'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: "Quiz Creator",
  description: "Interactive Quiz Parser for Obsidian",
  base: "/quiz-creator/",
  srcExclude: ['internal/**'],

  locales: {
    root: {
      label: 'English',
      lang: 'en-US',
      themeConfig: {
        nav: [
          { text: 'Home', link: '/' },
          { text: 'Installation', link: '/installation/brat' },
          { text: 'Create your first quiz', link: '/create-your-first-quiz' }
        ],
        sidebar: [
          {
            text: 'Installation',
            collapsed: false,
            items: [
              { text: 'With BRAT (Recommended)', link: '/installation/brat' },
              { text: 'From source code', link: '/installation/manual' }
            ]
          },
          {
            text: 'Getting started',
            collapsed: false,
            items: [
              { text: 'Create your first quiz', link: '/create-your-first-quiz' }
            ]
          }
        ],
        socialLinks: [
          { icon: 'github', link: 'https://github.com/Soviji13/quiz-creator' }
        ]
      }
    },
    es: {
      label: 'Spanish',
      lang: 'es-ES',
      themeConfig: {
        nav: [
          { text: 'Inicio', link: '/es/' },
          { text: 'Instalación', link: '/es/installation/brat' },
          { text: 'Crea tu primer quiz', link: '/es/create-your-first-quiz' }
        ],
        sidebar: [
          {
            text: 'Instalación',
            collapsed: false,
            items: [
              { text: 'Con BRAT (Recomendado)', link: '/es/installation/brat' },
              { text: 'Desde el código fuente', link: '/es/installation/manual' }
            ]
          },
          {
            text: 'Primeros pasos',
            collapsed: false,
            items: [
              { text: 'Crea tu primer quiz', link: '/es/create-your-first-quiz' }
            ]
          }
        ],
        socialLinks: [
          { icon: 'github', link: 'https://github.com/Soviji13/quiz-creator' }
        ]
      }
    }
  }
});
