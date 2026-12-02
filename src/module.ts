import { addPluginTemplate, addTemplate, defineNuxtModule } from '@nuxt/kit'
import { defaults, libraryName } from './config'
import {
  resolveCache,
  resolveComponents,
  resolveImports,
  resolveLazyload,
  resolveOptions,
  resolveStyles,
  localePlugin,
  transformPlugin
} from './core/index'
import { getLayersDir, initLibraryDir } from './utils'
import type { ModuleOptions } from './types'
export type { ModuleOptions } from './types'

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: libraryName,
    configKey: libraryName,
    compatibility: {
      nuxt: '>=3'
    }
  },
  defaults,
  async setup (options, nuxt) {
    const layers = getLayersDir(nuxt.options._layers)

    // disable the `cache` option when building applications
    if (!nuxt.options.dev) {
      options.cache = false
    }

    await initLibraryDir()
    resolveOptions(options)
    nuxt.options.imports.autoImport !== false && resolveImports(options)
    nuxt.options.components !== false && resolveComponents(options)
    options.cache && addTemplate(resolveCache(options))
    options.lazyload && addPluginTemplate(resolveLazyload(options))

    nuxt.hook('vite:extendConfig', (config, { isClient }) => {
      const mode = isClient ? 'client' : 'server'

      config.plugins = config.plugins || []
      config.plugins.push(
        transformPlugin.vite({
          layers,
          include: options.include,
          exclude: options.exclude,
          components: options.components,
          sourcemap: nuxt.options.sourcemap[mode],
          transformStyles: name => resolveStyles(options, name)
        })
      )

      if (options.defaultLocale && options.defaultLocale !== 'zh-CN') {
        config.plugins.push(
          localePlugin.vite({
            sourcemap: nuxt.options.sourcemap[mode],
            locale: options.defaultLocale
          })
        )
      }
    })

    nuxt.hook('webpack:config', (configs) => {
      configs.forEach((config) => {
        const mode = config.name === 'client' ? 'client' : 'server'

        config.plugins = config.plugins || []
        config.plugins.push(
          transformPlugin.webpack({
            layers,
            include: options.include,
            exclude: options.exclude,
            components: options.components,
            sourcemap: nuxt.options.sourcemap[mode],
            transformStyles: name => resolveStyles(options, name)
          })
        )

        if (options.defaultLocale && options.defaultLocale !== 'zh-CN') {
          config.plugins.push(
            localePlugin.webpack({
              sourcemap: nuxt.options.sourcemap[mode],
              locale: options.defaultLocale
            })
          )
        }
      })
    })
  }
})
