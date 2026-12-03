import h from '@satorijs/element'
import { describe, expect, it } from 'vitest'
import { adapterName, InvalidMessageContent, neutralContent, toWire, wireContent } from '@/plugin/internal/adapter/satori/wire'

describe('NTQQ names at the Satori boundary', () => {
  it('round-trips native elements inside a forwarded message without changing platform or source data', () => {
    const content = h('message', {}, [
      h('ntqq:ark', { data: '{"app":"x"}' }, '[分享]'),
      h('ntqq:market-face', { emojiPackageId: '12', emojiId: 'ab1234', key: 'face-key' }, [h.image('https://example.com/face.gif')]),
      h('face', { id: '13' }),
    ]).toString()
    const event = { platform: 'ntqq', login: { platform: 'ntqq' }, message: { content } }
    const wire = toWire(event, 'ntqq')
    expect(wire.platform).toBe('ntqq')
    expect(wire.login.platform).toBe('ntqq')
    expect(wire.message.content).toContain('<luckylillia-ntqq:ark ')
    expect(wire.message.content).toContain('<luckylillia-ntqq:market-face ')
    expect(wire.message.content).toContain('<face id="13" platform="ntqq"/>')
    expect(neutralContent(wire.message.content, 'ntqq')).toBe(content)
    expect(event.platform).toBe('ntqq')
    expect(event.message.content).toBe(content)
  })

  it.each([
    '<message><llonebot:ark/></message>',
    '<message><ntqq:ark/></message>',
    '<audio llonebot:cover="image"/>',
    '<audio ntqq:cover="image"/>',
    '<face id="13" platform="llonebot"/>',
  ])('rejects obsolete NTQQ names in %s', content => {
    expect(() => neutralContent(content, 'ntqq')).toThrow(InvalidMessageContent)
  })

  it.each(['ntqq', 'qq', 'telegram'])('namespaces %s elements and extension attributes by adapter', (platform) => {
    const content = `<${platform}:custom><audio src="url" ${platform}:cover="image"/></${platform}:custom>`
    const wire = wireContent(content, platform)
    expect(wire).toBe(`<luckylillia-${platform}:custom><audio src="url" luckylillia-${platform}:cover="image"/></luckylillia-${platform}:custom>`)
    expect(neutralContent(wire, platform)).toBe(content)
    expect(adapterName(platform)).toBe(`luckylillia-${platform}`)
    expect(wireContent(`<audio ${platform}:cover="image"/>`, platform)).toBe(`<audio luckylillia-${platform}:cover="image"/>`)
    expect(neutralContent(`<audio\n luckylillia-${platform}:cover="image"/>`, platform)).toBe(`<audio ${platform}:cover="image"/>`)
  })

  it('leaves plain text, standard markup and unrelated namespaces untouched', () => {
    const text = 'ntqq:123456 luckylillia https://www.luckylillia.com'
    expect(wireContent(text, 'ntqq')).toBe(text)
    const content = '<qq:custom/><face id="13"/>'
    expect(wireContent(content, 'telegram')).toBe(content)
    expect(neutralContent(content, 'telegram')).toBe(content)
    expect(neutralContent('<luckylillia-qq:custom/>', 'telegram')).toBe('<luckylillia-qq:custom/>')
    expect(wireContent('<b>hi &amp; hello</b>', 'qq')).toBe('<b>hi &amp; hello</b>')
  })
})
