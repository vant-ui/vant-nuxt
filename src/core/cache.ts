import { libraryName } from '../config'
import type { ModuleOptions } from '../types'
import { camelize } from '../utils'

export function resolveCache (config: ModuleOptions) {
  const { defaultLocale } = config
  const locale = camelize(defaultLocale)

  return {
    filename: `${libraryName}-cache.mjs`,
    getContents: () => {
      return `export * from '${libraryName}';
${
  defaultLocale !== 'zh-CN'
    ? `import ${locale} from '${libraryName}/es/locale/lang/${defaultLocale}.mjs';
import { Locale } from '${libraryName}';
Locale.use('${defaultLocale}', ${locale});`
    : ''
}`
    }
  }
}
