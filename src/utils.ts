import { dirname } from 'node:path'
import { createResolver } from '@nuxt/kit'
import type { NuxtConfigLayer } from '@nuxt/schema'
import { libraryName } from './config'

let libraryDir: string | undefined

export async function initLibraryDir () {
  const { resolvePath } = createResolver(import.meta.url)
  libraryDir = await resolvePath(`${libraryName}/package.json`).then(dirname)
}

export function resolveLibraryPath (path: string): string {
  return `${libraryDir ?? libraryName}/${path}`
}

export function resolveComponentPath (
  path: string,
  cache: boolean | undefined
): string {
  if (cache) {
    return `#build/${libraryName}-cache.mjs`
  }

  return resolveLibraryPath(path)
}

export function getLayersDir (layers: NuxtConfigLayer[]) {
  const list = []

  for (const layer of layers) {
    const srcDir = layer.config.srcDir || layer.cwd
    if (
      srcDir.includes('node_modules') &&
      layer.config[libraryName]?.importStyle !== false
    ) {
      list.push(srcDir)
    }
  }

  return list
}

export function isObject (value: unknown): value is Record<any, any> {
  return value !== null && typeof value === 'object'
}

export function toArray<T extends any | any[]> (
  value: T
): T extends any[] ? T : T[] {
  return (Array.isArray(value) ? value : [value]) as any
}

export function toRegExp (arr: string[], flags?: string): RegExp {
  return new RegExp(`\\b(${arr.join('|')})\\b`, flags)
}

export function genSideEffectsImport (from: string): string {
  const fromPath = resolveLibraryPath(from)
  return `import '${fromPath}';\n`
}

export function camelize (value: string): string {
  return value.replace(/(^|-)(\w)/g, (a, b, c) => c.toUpperCase())
}

export function hyphenate (value: string): string {
  return value.replace(/\B([A-Z])/g, '-$1').toLowerCase()
}
