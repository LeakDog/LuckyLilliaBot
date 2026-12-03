import h from '@satorijs/element'
import { Methods } from '@satorijs/protocol'
import type { Bot } from '@luckylillia-dev/plugin-sdk'
import { camelize } from 'cosmokit'

export function adapterName(platform: string): string {
  return `luckylillia-${platform}`
}

export class InvalidMessageContent extends Error {}

type Rewrite = (element: h) => h

function rewrite(content: string, from: readonly string[], change: Rewrite, faces: boolean): string {
  // Left as it is unless there is something to rename, so the markup stays byte for byte
  if (!from.some(prefix => content.includes(`<${prefix}:`) || [' ', '\t', '\r', '\n'].some(space => content.includes(`${space}${prefix}:`)))
    && !(faces && content.includes('<face'))) return content
  const visit = (elements: h[]): h[] => elements.map((element) => {
    const changed = change(element)
    return h(changed.type, changed.attrs, visit(element.children))
  })
  return visit(h.parse(content)).join('')
}

function rename(element: h, from: readonly string[], to: string, face?: (attrs: Record<string, any>) => Record<string, any>): h {
  const name = (value: string, prefixes = from, target = to) => {
    const prefix = prefixes.find(prefix => value.startsWith(`${prefix}:`))
    return prefix ? `${target}:${value.slice(prefix.length + 1)}` : value
  }
  // Element parses attribute names into camelCase, including the adapter's hyphenated prefix.
  const attrPrefixes = from.map(prefix => camelize(prefix))
  let attrs = Object.fromEntries(Object.entries(element.attrs).map(([key, value]) => [name(key, attrPrefixes, camelize(to)), value]))
  if (element.type === 'face' && face) attrs = face(attrs)
  return h(name(element.type), attrs)
}

/** A bot's element markup as its clients know it. */
export function wireContent(content: string, platform: string): string {
  const from = [platform]
  return rewrite(content, from, element => rename(element, from, adapterName(platform),
    platform === 'ntqq' ? attrs => ({ ...attrs, platform }) : undefined), platform === 'ntqq')
}

/** A client's element markup as the neutral layer reads it. */
export function neutralContent(content: string, platform: string): string {
  const from = [adapterName(platform)]
  const obsolete = [platform, 'llonebot']
  return rewrite(content, [...from, ...obsolete], element => {
    const oldElement = obsolete.some(prefix => element.type.startsWith(`${prefix}:`))
    const oldAttribute = Object.keys(element.attrs).some(key => obsolete.some(prefix => key.startsWith(`${camelize(prefix)}:`)))
    if (oldElement || oldAttribute || (element.type === 'face' && element.attrs.platform === 'llonebot')) {
      throw new InvalidMessageContent(`Use ${adapterName(platform)}: for extension elements and attributes, and ${platform} for platform.`)
    }
    return rename(element, from, platform,
      platform === 'ntqq' ? ({ platform: _, ...attrs }) => attrs : undefined)
  }, true)
}

/**
 * An event or resource as clients get it: message elements converted without mutating the bot's data,
 * and nothing undefined, as JSON would have it. Platform names already match the bot's platform.
 */
export function toWire<T>(value: T, platform: string): T {
  if (Array.isArray(value)) return value.map(item => toWire(item, platform)) as T
  if (!value || typeof value !== 'object') return value
  const out: Record<string, unknown> = {}
  for (const [key, field] of Object.entries(value)) {
    if (field === undefined) continue
    if (key === 'content' && typeof field === 'string') out[key] = wireContent(field, platform)
    else out[key] = toWire(field, platform)
  }
  return out as T
}

/** The bot's own call for a Satori method, if it has one; createMessage and getLogin are the adapter's. */
export function implemented(bot: Bot, name: string): boolean {
  if (name === 'createMessage' || name === 'getLogin') return true
  return typeof (bot as unknown as Record<string, unknown>)[name] === 'function'
}

/** Satori's features: the methods the bot has, and what it says it can send. */
export function featuresOf(bot: Bot): string[] {
  const methods = Object.entries(Methods).filter(([, method]) => implemented(bot, method.name)).map(([feature]) => feature)
  return [...methods, ...(bot.features ?? [])]
}
