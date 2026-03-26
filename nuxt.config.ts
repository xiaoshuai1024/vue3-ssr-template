import { fileURLToPath } from 'node:url'
import { explicitRoutes } from './config/explicit-routes'

const routingExplicit = process.env.NUXT_ROUTING_MODE === 'explicit'

export default defineNuxtConfig({
  compatibilityDate: '2025-03-01',

  devtools: { enabled: true },

  modules: [
    '@nuxt/eslint',
    '@pinia/nuxt',
    '@nuxtjs/i18n',
    '@nuxtjs/robots',
    '@nuxtjs/sitemap',
    './modules/degradation',
    './modules/routing-mode',
  ],

  i18n: {
    locales: [
      { code: 'en', language: 'en-US', file: 'en.json', name: 'English' },
      { code: 'zh', language: 'zh-CN', file: 'zh.json', name: '中文' },
    ],
    defaultLocale: 'en',
    langDir: 'locales',
    strategy: 'prefix_except_default',
    detectBrowserLanguage: false,
  },

  site: {
    url: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  },

  sitemap: {
    autoI18n: true,
  },

  runtimeConfig: {
    /** Upstream API base for demo proxy (optional) */
    upstreamBase: process.env.NUXT_UPSTREAM_BASE || 'https://httpbin.org',
    public: {
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000',
      /** Static assets CDN prefix (empty = same-origin) */
      cdnUrl: process.env.NUXT_APP_CDN_URL || '',
    },
  },

  app: {
    cdnURL: process.env.NUXT_APP_CDN_URL || undefined,
  },

  routeRules: {
    '/api/**': {
      headers: { 'cache-control': 's-maxage=0' },
    },
  },

  nitro: {
    errorHandler: fileURLToPath(new URL('./server/error-handler.ts', import.meta.url)),
    alias: {
      '#degradation': fileURLToPath(new URL('./server/utils', import.meta.url)),
    },
  },

  hooks: {
    'pages:extend'(pages) {
      if (!routingExplicit) return
      pages.splice(0, pages.length)
      for (const r of explicitRoutes) {
        pages.push({
          name: r.name,
          path: r.path,
          file: r.file,
        })
      }
    },
  },

  ignore: routingExplicit ? ['pages/**/*.vue'] : [],
})
