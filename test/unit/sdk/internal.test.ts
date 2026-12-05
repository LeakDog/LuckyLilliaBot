import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import type { QQOfficialApi } from '@/plugin/internal/protocol/qq-official/api'
import { officialInternal } from '@/plugin/internal/protocol/qq-official/internal'
import { internalNames, renderInternal, SDK_INTERNAL } from '../../../scripts/gen-sdk-internal.mts'
import { internalOf } from '../../../packages/plugin-sdk/src/internal'
import type { Bot } from '../../../packages/plugin-sdk/src/universal'

describe('the SDK types of bot.internal', () => {
  it('name every method the code makes: run scripts/gen-sdk-internal.mts after adding or dropping one', () => {
    expect(readFileSync(SDK_INTERNAL, 'utf8').split('\r\n').join('\n')).toBe(renderInternal())
  })

  it('marks every legacy NTQQ method deprecated while exposing native capability groups directly', () => {
    const source = renderInternal()
    for (const [, action] of internalNames().account) expect(source).toContain(`@deprecated Legacy OneBot \`${action}\``)
    expect(source).toContain('export interface NTQQInternal extends NTQQNativeAPI')
    expect(source).not.toContain('readonly ntqq:')
    expect(source).toContain('export interface NTQQNativeAPI {}')
  })

  it('selects NTQQ actions using the ntqq platform identifier', () => {
    const internal = { setGroupCard: vi.fn() }
    const bot = { platform: 'ntqq', internal } as unknown as Bot
    expect(internalOf(bot, 'ntqq')).toBe(internal)
    expect(internalOf(bot, 'qq')).toBeUndefined()
    expect(internalOf({ platform: 'luckylillia', internal } as unknown as Bot, 'ntqq')).toBeUndefined()
  })

  it('exposes group and guild namespaces on the qq bot while keeping deprecated root compatibility', async () => {
    const request = vi.fn(async () => ({ ok: true }))
    const internal = officialInternal({ request } as unknown as QQOfficialApi)
    const bot = { platform: 'qq', internal } as unknown as Bot
    const qq = internalOf(bot, 'qq')!
    expect(qq).toBe(internal)
    expect(internalOf(bot, 'ntqq')).toBeUndefined()

    await qq.group.sendMessage('GROUP', { content: 'group' })
    await qq.guild.sendMessage('CHANNEL', { content: 'guild' })
    await qq.group.deleteMessage('GROUP', 'GROUP_MESSAGE')
    await qq.guild.deleteMessage('CHANNEL', 'GUILD_MESSAGE')
    await qq.sendGuildMessage('CHANNEL_LEGACY', { content: 'legacy guild' })
    expect(request.mock.calls).toEqual([
      ['POST', '/v2/groups/GROUP/messages', { content: 'group' }, { params: undefined }],
      ['POST', '/channels/CHANNEL/messages', { content: 'guild' }, { params: undefined }],
      ['DELETE', '/v2/groups/GROUP/messages/GROUP_MESSAGE', undefined, { params: undefined }],
      ['DELETE', '/channels/CHANNEL/messages/GUILD_MESSAGE', undefined, { params: undefined }],
      ['POST', '/channels/CHANNEL_LEGACY/messages', { content: 'legacy guild' }, { params: undefined }],
    ])

    const source = renderInternal()
    expect(source).toContain('export interface QQGroupInternal')
    expect(source).toContain('export interface QQGuildInternal')
    expect(source).toContain('readonly group: QQGroupInternal')
    expect(source).toContain('readonly guild: QQGuildInternal')
  })
})
