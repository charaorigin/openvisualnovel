import path from 'node:path'
import { defineConfig } from '@rspress/core'
import { openvn } from './theme/openvn'

const base = process.env.DOCS_BASE || '/'
const repository = process.env.DOCS_REPOSITORY || 'https://github.com/charaoirgin/openvisualnovel'
const locales = [
  { lang: 'zh', label: '简体中文' },
  {
    lang: 'en',
    label: 'English',
    description: 'OpenVN is an open-source visual novel engine. Write stories in plain text, preview them in your browser and publish to the web, desktop and Android.',
  },
]

export default defineConfig({
  root: '.',
  base,
  siteOrigin: process.env.DOCS_ORIGIN,
  title: 'OpenVN',
  description: 'OpenVN 开源视觉小说引擎。用文本编写互动剧情，在浏览器中预览，发布到网页、桌面和 Android。',
  lang: 'zh',
  locales,
  logo: { light: '/ovn-black.png', dark: '/ovn-white.png', width: 89, height: 32 },
  icon: '/icon.png',
  route: {
    // Keep direct links in their requested language, regardless of browser locale.
    localeRedirect: 'never',
    extensions: ['.md', '.mdx'],
    exclude: ['doc_build/**', 'theme/**', 'public/**', 'README.md', 'AGENTS.md'],
    cleanUrls: false,
  },
  search: { mode: 'local' },
  llms: {
    // Rspress 2.2 uses the global description for every language by default.
    llmsTxt({ title, description, lang, sections }) {
      const summary = locales.find(locale => locale.lang === lang)?.description ?? description
      return [
        `# ${title}`,
        `> ${summary}`,
        ...sections.flatMap(section => [
          `## ${section.title}`,
          section.pages.map(page =>
            `- [${page.title}](${page.link})${page.description ? ' — ' + page.description : ''}`
          ).join('\n'),
        ]),
      ].join('\n\n')
    },
  },
  themeConfig: {
    socialLinks: [
      { icon: 'github', mode: 'link', content: repository },
    ],
    llmsUI: { placement: 'outline', viewOptions: ['markdownLink', 'viewMarkdown'] },
  },
  globalStyles: path.join(import.meta.dirname, 'theme/site.css'),

  builderConfig: {
    performance: {
      buildCache: {
        cacheDigest: [base, process.env.DOCS_ORIGIN, process.env.DOCS_REPOSITORY, process.env.DOCS_REF],
        buildDependencies: ['rspress.config.ts', 'source-links.mjs'],
      },
    },
    // Only added/removed content files require restarting the dev server.
    // Watching the entire project also catches Rspack's own cache writes.
    plugins: [{
      name: 'openvn:watch-content',
      setup(api) {
        api.modifyRsbuildConfig(config => {
          if (config.dev) config.dev.watchFiles = {
            paths: locales.map(({ lang }) => path.join(import.meta.dirname, lang)),
            type: 'restart',
            events: ['add', 'unlink'],
          }
        })
      },
    }],
    tools: {
      rspack: {
        module: {
          rules: [{
            test: /\.mdx?$/,
            enforce: 'pre',
            exclude: /node_modules/,
            loader: path.join(import.meta.dirname, 'source-links.mjs'),
          }],
        },
      },
    },
  },
  markdown: {
    shiki: { langs: ['ts', 'tsx', 'js', 'sh', 'powershell', 'json', openvn] },
  },
})
