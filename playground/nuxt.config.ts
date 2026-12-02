import { defineNuxtConfig } from 'nuxt/config'
import Vant from '../src/module'

export default defineNuxtConfig({
  modules: [Vant],
  compatibilityDate: '2026-11-30',
  vant: {
    // cache: false,
    lazyload: true,
    defaultLocale: 'en-US',
    imports: ['Locale', 'useCurrentLang']
  }
})
