import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { afterEach, describe, expect, it } from 'vitest'
import { Installer } from '@/plugin/internal/tool/market/installer'
import { nativePackages } from '@/plugin/internal/tool/market/native-packages'
import { Registries, type PackageManifest, type PackageVersion } from '@/plugin/internal/tool/market/registry'

const name = '@example/plugin-native'
const registry = 'https://native.example/packages/'
const keys = ['win32-x64', 'darwin-x64', 'darwin-arm64', 'linux-x64-glibc', 'linux-arm64-glibc', 'linux-x64-musl', 'linux-arm64-musl']
const manifest = (): PackageManifest => ({ name, version: '1.2.3',
  optionalDependencies: Object.fromEntries(keys.map(key => [name + '-' + key, '1.2.3'])),
  llbot: { native: { registry, targets: Object.fromEntries(keys.map(key => [key, { package: name + '-' + key, directory: key }])) } },
})
const platformKey = process.platform + '-' + process.arch + (process.platform === 'linux'
  ? ((process.report.getReport() as { header: { glibcVersionRuntime?: string } }).header.glibcVersionRuntime ? '-glibc' : '-musl') : '')

// Real compressed tar fixtures exercise extraction, integrity and the final atomic swap.
function archive(pkg: PackageManifest) {
  const data = Buffer.from(JSON.stringify(pkg))
  const header = Buffer.alloc(512)
  header.write('package/package.json')
  header.write('0000644\0', 100)
  header.write(data.length.toString(8).padStart(11, '0') + '\0', 124)
  header.write('        ', 148)
  header.write('0', 156)
  header.write('ustar\0', 257)
  header.write('00', 263)
  const sum = header.reduce((a, b) => a + b, 0)
  header.write(sum.toString(8).padStart(6, '0') + '\0 ', 148)
  const tarball = gzipSync(Buffer.concat([header, data, Buffer.alloc((512 - data.length % 512) % 512 + 1024)]))
  return { tarball, manifest: { ...pkg, dist: { tarball: registry + pkg.name + '.tgz',
    integrity: 'sha512-' + createHash('sha512').update(tarball).digest('base64') } } satisfies PackageVersion }
}
const scratch: string[] = []
afterEach(() => { for (const root of scratch.splice(0)) rmSync(root, { recursive: true, force: true }) })
function fixture(options: { missing?: boolean; corrupt?: boolean; wrongPlatform?: boolean } = {}) {
  const root = mkdtempSync(path.join(tmpdir(), 'native-install-test-')); scratch.push(root)
  const pkg = manifest()
  pkg.dependencies = { ordinary: '1.0.0' }
  const [os, cpu, libc] = platformKey.split('-')
  const selected = archive({ name: name + '-' + platformKey, version: pkg.version,
    os: [options.wrongPlatform ? 'unsupported' : os], cpu: [cpu], ...(libc ? { libc: [libc] } : {}) })
  const ordinary = archive({ name: 'ordinary', version: '1.0.0' })
  const requests: string[] = []
  const client = new Registries(['https://npm.example/'], async url => {
    requests.push(url)
    if (url === registry + selected.manifest.name + '.tgz') return new Response(options.corrupt ? 'broken' : new Uint8Array(selected.tarball))
    if (url === ordinary.manifest.dist.tarball) return new Response(new Uint8Array(ordinary.tarball))
    const urlObject = new URL(url)
    const source = url.startsWith(registry) ? selected : ordinary
    const expectedPath = url.startsWith(registry) ? '/packages/' : '/'
    if (decodeURIComponent(urlObject.pathname) !== expectedPath + source.manifest.name) throw new Error('Unexpected metadata request ' + url)
    if (options.missing && source === selected) return new Response(null, { status: 404 })
    return Response.json({ name: source.manifest.name, 'dist-tags': { latest: source.manifest.version }, versions: { [source.manifest.version]: source.manifest } })
  })
  return { root, selected, requests, installer: new Installer(client, root, new Set()), source: archive(pkg) }
}

describe('split native packages', () => {
  it.each(keys)('selects exactly %s before any registry lookup', key => {
    const [os, cpu, libc] = key.split('-')
    expect(nativePackages(manifest(), os, cpu, libc)?.selected).toBe(name + '-' + key)
  })
  it('rejects unsupported platforms, foreign package names and non-exact versions', () => {
    expect(() => nativePackages(manifest(), 'win32', 'arm64')).toThrow('unsupported')
    const pkg = manifest()
    pkg.optionalDependencies![name + '-win32-x64'] = '^1.2.3'
    expect(() => nativePackages(pkg, 'win32', 'x64')).toThrow('invalid')
    expect(nativePackages({ name: 'ordinary', version: '1.0.0' }, 'win32', 'x64')).toBeUndefined()
  })
  it('installs the matching CNB-style dependency with the host HTTP transport; regular dependencies keep their source', async () => {
    const { installer, source, root, requests, selected } = fixture()
    const result = await installer.install(source)
    expect(result.packages).toBe(3)
    const installed = JSON.parse(readFileSync(path.join(root, name, 'node_modules', selected.manifest.name, 'package.json'), 'utf8'))
    expect(installed.name).toBe(selected.manifest.name)
    expect(requests.filter(url => url.startsWith(registry) && !url.endsWith('.tgz'))).toHaveLength(1)
    expect(requests.some(url => url === 'https://npm.example/ordinary')).toBe(true)
  })
  it.each([{ missing: true }, { corrupt: true }, { wrongPlatform: true }])('preserves the previous plugin when its required native package fails: %j', async options => {
    const { installer, source, root, requests } = fixture(options)
    const old = path.join(root, name)
    mkdirSync(old, { recursive: true })
    writeFileSync(path.join(old, 'old.txt'), 'still installed')
    await expect(installer.install(source)).rejects.toThrow()
    expect(readFileSync(path.join(old, 'old.txt'), 'utf8')).toBe('still installed')
    expect(existsSync(path.join(old, 'package.json'))).toBe(false)
    if (options.missing || options.wrongPlatform) expect(requests.some(url => url.endsWith('.tgz'))).toBe(false)
    if (options.corrupt) expect(requests.some(url => url.startsWith('https://npm.example/') && url.includes('plugin-native'))).toBe(false)
  })
})
