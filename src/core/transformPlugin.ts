import { createUnplugin } from 'unplugin'
import MagicString from 'magic-string'
import { findStaticImports, parseStaticImport } from 'mlly'
import type { NuxtOptions } from '@nuxt/schema'
import { allImportsWithStyle, libraryName } from '../config'
import { camelize, genSideEffectsImport, toRegExp } from '../utils'
import type { PresetImport, TransformOptions } from '../types'

interface PluginOptions extends TransformOptions {
  layers: string[];
  components: PresetImport[];
  sourcemap?: NuxtOptions['sourcemap']['client'];
  transformStyles: (name: string) => undefined | string;
}

const componentsRegExp =
  /(?<=[ (])_?resolveComponent\(\s*["'](lazy-|Lazy)?([^'"]*?)["'][\s,]*[^)]*\)/g
const lazyComponentsRegExp =
  /\/virtual:nuxt-component:(?:lazy(?:-[A-Za-z]+)?|client|server):Van([A-Za-z0-9_$]+):/
const importsRegExp = toRegExp(Object.keys(allImportsWithStyle), 'g')

function collectComponentNames (code: string): Set<string> {
  const names = new Set<string>()
  const componentRegExp = new RegExp(
    `${libraryName}(/es/[A-Za-z-]+/index|-cache).mjs$`
  )

  if (componentRegExp.test(code) || code.includes('virtual:nuxt-component:')) {
    const imports = findStaticImports(code)

    for (const statement of imports) {
      if (statement.specifier.includes('virtual:nuxt-component:')) {
        const match = lazyComponentsRegExp.exec(statement.specifier)
        if (match && match[1]) {
          names.add(match[1])
        }
        continue
      }

      if (!componentRegExp.test(statement.specifier)) {
        continue
      }

      const { namedImports } = parseStaticImport(statement)

      if (namedImports) {
        for (const name of Object.keys(namedImports)) {
          names.add(name)
        }
      }
    }
  }

  return names
}

export const transformPlugin = createUnplugin((options: PluginOptions) => {
  const { components, layers, include, exclude, transformStyles } = options

  return {
    name: `${libraryName}:transform`,
    enforce: 'post',
    transformInclude (id) {
      if (layers.some(layer => id.startsWith(layer))) {
        return true
      }
      if (exclude.some(pattern => id.match(pattern))) {
        return false
      }
      if (include.some(pattern => id.match(pattern))) {
        return true
      }
    },
    transform (code, id) {
      const styles = new Set<string>()
      const s = new MagicString(code)

      collectComponentNames(code).forEach((name) => {
        if (components.includes(name)) {
          styles.add(`Van${name}`)
        }
      })

      s.replace(componentsRegExp, (full, lazy, name) => {
        styles.add(camelize(name))
        return full
      })

      s.replace(importsRegExp, (full, name) => {
        styles.add(name)
        return full
      })

      if (styles.size) {
        let imports: string = ''

        for (const name of styles) {
          const style = transformStyles(name)
          if (style) {
            imports += genSideEffectsImport(style)
          }
        }

        s.prepend(imports)
      }

      if (s.hasChanged()) {
        return {
          code: s.toString(),
          map: options.sourcemap
            ? s.generateMap({ source: id, includeContent: true, hires: true })
            : undefined
        }
      }
    }
  }
})
