// Writes packages/plugin-sdk/src/internal.ts: the names of every bot.internal method, from the code that makes them.
// `--check` only says whether the file is current. Run: npx tsx --tsconfig tsconfig.json scripts/gen-sdk-internal.mts
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import accountMethods from '@/ntqq/onebot-internal.json'
import { groupInternal, guildInternal, officialInternal } from '@/plugin/internal/protocol/qq-official/internal'

export const SDK_INTERNAL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../packages/plugin-sdk/src/internal.ts')

/** The QQ account's methods with the OneBot action each runs, and the official bot's grouped and legacy method names. */
export function internalNames() {
  const account = Object.entries(accountMethods)
  const api = {} as never
  const codePoint = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)
  const group = Object.keys(groupInternal(api)).sort(codePoint)
  const guild = Object.keys(guildInternal(api)).sort(codePoint)
  const qq = Object.keys(officialInternal(api)).filter(name => name !== 'group' && name !== 'guild').sort(codePoint)
  return {
    // Code-point order: the same file on every machine
    account: account.sort(([a], [b]) => codePoint(a, b)),
    qqGroup: group,
    qqGuild: guild,
    qq,
  }
}

export function renderInternal(names = internalNames()): string {
  const methods = (list: string[]) => list.map(name => `  ${name}: Call`).join('\n')
  const groupSet = new Set(names.qqGroup)
  const deprecatedQq = (list: string[]) => list.map((name) => {
    const replacement = name === 'sendGuildMessage'
      ? 'guild.sendMessage'
      : name === 'deleteGuildMessage'
        ? 'guild.deleteMessage'
        : groupSet.has(name) ? `group.${name}` : `guild.${name}`
    return `  /** @deprecated Use \`${replacement}\` on internal. */\n  ${name}: Call`
  }).join('\n')
  return `// Written by scripts/gen-sdk-internal.mts from the code that makes these methods; do not edit by hand.
import type { Bot } from './universal.js'

type Call = (...args: any[]) => Promise<any>

/**
 * Native capability groups live directly on internal; import the NTQQ plugin's /native types for their signatures.
 * Deprecated root methods retain their OneBot parameters and results; message_id also accepts session.messageId.
 */
export interface NTQQInternal extends NTQQNativeAPI {
${names.account.map(([name, action]) => `  /** @deprecated Legacy OneBot \`${action}\`. Use native capability groups on internal (messages, groups, etc.). */\n  ${name}(params?: Record<string, unknown>): Promise<any>`).join('\n')}
}

/** Extended by @luckylillia-dev/plugin-nt-protocol/native; type-only, no protocol startup. */
export interface NTQQNativeAPI {}

/** @deprecated Use NTQQInternal. The NTQQ platform is named \`ntqq\`. */
export type LuckyLilliaInternal = NTQQInternal

/**
 * Group, C2C, media, menu and panel endpoints on \`bot.internal.group\` of the QQ official bot (\`qq\`).
 * Path parameters are raw Tencent IDs, in order; then the body, or the query for GET and DELETE.
 */
export interface QQGroupInternal {
${methods(names.qqGroup)}
}

/**
 * Guild, channel and guild-DM endpoints on \`bot.internal.guild\` of the QQ official bot (\`qq\`).
 * Path parameters are raw Tencent IDs (without the neutral API's \`qqguild:\` prefix), in order; then the body, or
 * the query for GET and DELETE.
 */
export interface QQGuildInternal {
${methods(names.qqGuild)}
}

/**
 * \`bot.internal\` of the QQ official bot (\`qq\`): grouped under \`group\` and \`guild\` (also reachable through Satori
 * \`/v1/internal/<group>/<method>\`). Root methods are deprecated aliases kept for source compatibility.
 */
export interface QQInternal {
  readonly group: QQGroupInternal
  readonly guild: QQGuildInternal
${deprecatedQq(names.qq)}
}

export interface PlatformInternals {
  ntqq: NTQQInternal
  qq: QQInternal
}

/**
 * The bot's \`internal\` with the methods of its platform typed, when the bot is on that platform; undefined otherwise:
 * \`internalOf(session.bot, 'qq')?.group.getGroupInfo(groupOpenid)\`.
 */
export function internalOf<P extends keyof PlatformInternals>(bot: Bot, platform: P): PlatformInternals[P] | undefined {
  return bot.platform === platform ? bot.internal as unknown as PlatformInternals[P] : undefined
}
`
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const content = renderInternal()
  if (process.argv.includes('--check')) {
    const current = readFileSync(SDK_INTERNAL, 'utf8').replace(/\r\n/g, '\n')
    if (current !== content) {
      console.error(`${SDK_INTERNAL} is out of date: run scripts/gen-sdk-internal.mts`)
      process.exit(1)
    }
  } else {
    writeFileSync(SDK_INTERNAL, content)
    console.log(`wrote ${SDK_INTERNAL}`)
  }
}
