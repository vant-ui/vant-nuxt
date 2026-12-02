import { useNuxt } from '@nuxt/kit'
import { libraryName } from '../config'
import type { ModuleOptions } from '../types'

export function resolveOptions (config: ModuleOptions) {
  const { cache } = config
  const nuxt = useNuxt()

  nuxt.options.vite.optimizeDeps ||= {}
  nuxt.options.vite.optimizeDeps.include ||= []

  if (cache) {
    nuxt.options.vite.optimizeDeps.include.push(libraryName)
    nuxt.hook('vite:extendConfig', (config, { isServer }) => {
      const noExternal = config.ssr?.noExternal

      if (!isServer || noExternal === true) {
        return
      }
      config.ssr ||= {}
      config.ssr.noExternal = [
        ...(Array.isArray(noExternal) ? noExternal : []),
        libraryName
      ]
    })
  } else {
    nuxt.options.build.transpile.push(libraryName)
    nuxt.options.vite.optimizeDeps.exclude ||= []
    nuxt.options.vite.optimizeDeps.exclude.push(libraryName)
  }
}
