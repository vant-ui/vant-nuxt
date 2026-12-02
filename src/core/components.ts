import { addComponent } from '@nuxt/kit'
import { libraryName } from '../config'
import { hyphenate, resolveComponentPath, toArray } from '../utils'
import type { ModuleOptions } from '../types'

export function resolveComponents (config: ModuleOptions) {
  const { components, excludeExports, cache } = config

  components.forEach((item) => {
    const [name, alias, from] = toArray(item)
    if (excludeExports.includes(name)) {
      return
    }
    const filePath =
      !from || from === libraryName ? `es/${hyphenate(name)}/index.mjs` : from

    addComponent({
      export: name,
      name: alias || `Van${name}`,
      filePath: resolveComponentPath(filePath, cache)
    })
  })
}
