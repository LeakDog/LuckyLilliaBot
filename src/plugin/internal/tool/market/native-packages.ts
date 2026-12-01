import type { PackageManifest } from './registry'

export interface NativePackages {
  registry: string
  selected: string
  names: Set<string>
}

/** Explicit native dependencies are optional to npm, but the matching one is required by the plugin. */
export function nativePackages(manifest: PackageManifest, platform: string, arch: string, libc?: string): NativePackages | undefined {
  const native = (manifest.llbot as { native?: unknown } | undefined)?.native
  if (native === undefined) return
  const fail = (): never => { throw new Error(`${manifest.name}: invalid llbot.native platform dependencies`) }
  if (!native || typeof native !== 'object') return fail()
  const { registry, targets } = native as { registry?: unknown; targets?: unknown }
  if (typeof registry !== 'string' || !targets || typeof targets !== 'object' || Array.isArray(targets)) return fail()
  const url = new URL(registry)
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) return fail()
  const key = `${platform}-${arch}${platform === 'linux' ? '-' + libc : ''}`
  let selected: string | undefined
  const names = new Set<string>()
  for (const [target, value] of Object.entries(targets)) {
    if (!/^(?:win32|darwin|linux)-(?:x64|arm64)(?:-(?:glibc|musl))?$/.test(target)) return fail()
    const name = (value as { package?: unknown } | null)?.package
    if (typeof name !== 'string' || name !== manifest.name + '-' + target || manifest.optionalDependencies?.[name] !== manifest.version) return fail()
    names.add(name)
    if (target === key) selected = name
  }
  if (!selected) throw new Error(`${manifest.name}: unsupported native platform ${key}`)
  return { registry: url.href, selected, names }
}
