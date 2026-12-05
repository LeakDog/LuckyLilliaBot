# 跨平台与平台接口

## 跨平台写法

### 通用元素与扩展元素

文本、`at`、`quote`、`img`、`audio`、`video`、`file`、`p`、`br`、`<message forward>` 等使用 Satori 元素形状。媒体格式、上传和合并转发仍由平台决定。四种扩展元素有统一能力声明和默认降级：

| 元素 | 写法 | 默认降级 |
|---|---|---|
| Markdown | `h('markdown', {}, '# 标题\n**粗体**')` | 转成通用文字、格式和图片元素 |
| 按钮 | `h('button', { text: '/sign' }, '签到')` | 指令提示或链接；回调按钮丢弃 |
| 卡片 | `h('card', { title, url, desc, image, prompt })` | 带链接的标题、描述和图片 |
| QQ 表情 | `h('face', { id: '13', name: '呲牙' })` | `[呲牙]`；未写 `name` 时为 `[表情]` |

**平台支持：** 官方机器人支持 Markdown 和按钮；卡片在官方群聊、单聊中转换为 Markdown（加粗标题链接、描述和图片，原生 ark 需单独申请权限），在频道中使用 ark。NTQQ 和官方频道支持原生 QQ 表情。

**Markdown 降级：** 去掉 Markdown 标记后，粗体、链接、代码和图片仍保留为通用元素；列表用“• ”，引用用“｜”。

**按钮写法：** 一行按钮用 `h('button-group', {}, [...])` 包裹，`type` 决定点击行为：

| `type` | 相关字段 | 点击行为与降级 |
|---|---|---|
| 未指定或 `input` | `text`，缺省为按钮文字 | 点击发送指令；降级为“签到（发送「/sign」）”，文字与指令相同时为“「签到」” |
| `link` | `href` | 打开链接；降级为链接 |
| `action` | `id` | 产生 `interaction/button`，从 `session.event.button` 读取；无通用降级，默认丢弃 |

官方专用按钮字段可通过 `action` 设置，优先于通用属性，详见 SDK 的 `ButtonAttrs`。

### 能力与流式回复

`bot.features` 中的 `message.markdown`、`message.button`、`message.card`、`message.face` 控制上述降级；其他能力用于按平台做分支判断：

| 能力 | 含义 |
|---|---|
| `message.forward` | 合并转发 |
| `message.stream` | Markdown 流式回复 |
| `message.proactive` | 支持主动发送（受平台额度和授权限制） |
| `guild.plain` | 群没有独立子频道，群 ID 同时作为会话 ID |

流式回复对同一条回复复用同一个 `Session`：

```ts
await session.send(h('markdown', { stream: true }, '第一部分。'))
await session.send(h('markdown', { stream: 'end' }, '\n最后一部分。'))
```

官方单聊会把片段追加成同一个气泡，群聊则先缓冲、结束后合并发送。最终片段传 `stream: 'end'`，未显式结束会在最后一个片段后 10 秒自动收尾；缓冲期间返回结果可能暂无消息 ID。不支持 `message.stream` 的 Bot 会把每个片段作为独立消息发出，应先判断能力决定逐片发送还是汇总发送。

使用 `Session` 发送会自动带回 `referrer`，以便区分同一频道内并行生成的回复。

### 自定义降级

`bot/fallback` 在 `bot/before-send` 之后运行。宿主对不支持的 `markdown`/`card`/`face` 和每行按钮依次询问监听器，首个返回内容者生效；返回 `undefined` 继续尝试或走默认降级，返回空字符串则丢弃。返回结果直接发送，不再递归降级。

```ts
ctx.on('bot/fallback', (bot, channelId, element) => {
  if (element.type !== 'face') return
  return h.text('表情：' + (element.attrs.name || element.attrs.id || '未知'))
})
```

例如渲染插件可将 `markdown` 转为图片后返回 `h.image(png, 'image/png')`；依赖可选渲染服务时通过局部 `ctx.inject` 注册监听。

### QQ 平台差异

#### 账号与资源 ID

NTQQ 的 `platform` 为 `ntqq`，提供普通 QQ 身份；官方机器人的 `platform` 为 `qq`，每个 AppID 只提供 `qq:<AppID>` 一个 Bot，统一承载群聊、单聊和频道。频道资源 ID 带 `qqguild:` 前缀，与群聊的数据空间隔离；它不是单独的 Bot 或平台。中立层允许同平台不同 `selfId`；可配置的账号数量由具体消息源插件决定。

官方机器人的 ID 约定如下，Bot 方法和会话使用同一套 ID：

| 对象 | ID 示例 |
|---|---|
| 群聊及其用户 | 群 openid、用户 openid，保持原值 |
| 单聊会话 | `private:<openid>` |
| 频道、子频道、频道用户、频道消息 | `qqguild:<腾讯原始 ID>` |
| 频道私信会话 | `private:qqguild:<私信 guild ID>_<私信 channel ID>` |
| 频道私信事件中的 `guildId` | `qqguild:<来源频道 ID>_<私信 guild ID>` |
| Bot 自身用户及对它的 @ | AppID，与 `bot.selfId` 一致 |

将 Session 或 Bot 返回的资源 ID 原样传给 Bot 方法；频道消息里的 `at`、`sharp`、`quote` 也使用对应的 ID。分页的 `next`、事件的 `referrer`、按钮 ID 和按钮数据都是不透明值，原样传回，不自行添加前缀。Satori 客户端同样只看到一个 `qq` login，频道消息通过这套资源 ID 区分。

OneBot、Milky、Satori 是对外传输协议，多开一个连接不等于多登录一个 QQ。OneBot 11 和 Milky 是依赖 NTQQ 账号服务的独立插件；Satori 是宿主内置适配器，可把中立层多个 Bot 作为不同 login 提供给外部客户端。

#### 消息与回复限制

- 官方群默认仅投递 @ Bot 的消息（全量群消息需额外申请权限），匹配指令应统一使用 `stripped.content`。
- 官方被动回复按群消息 5 分钟 5 条、单聊 60 分钟 4 条记账（流式回复另计），`send`/`reply` 会自动携带触发事件的 `referrer`；无可用被动目标时转为受月额度限制的主动发送。
- `qq:ark24`、`qq:markdown`、`qq:rawmarkdown` 与 `ntqq:market-face`、`ntqq:ark` 属于平台专有元素，跨平台发送时通常仅保留其子内容。
- 收到的 QQ 表情会转为 `face`，NTQQ 收到官方 Markdown / 按钮也会解为对应扩展元素，原始 ark 保留平台前缀。

## 管理操作与平台接口

### 通用管理方法

Bot 只保证 `sendMessage`，标准管理方法均为可选。调用前检查接口和所需 ID：

```ts
if (session.guildId && session.userId && session.bot.muteGuildMember) {
  await session.bot.muteGuildMember(session.guildId, session.userId, 60_000)
}
```

| 功能 | 方法 |
|---|---|
| 消息查询和删除 | `getMessage`、`getMessageList`、`deleteMessage` |
| 用户好友 | `getUser`、`getFriendList`、`deleteFriend`、`handleFriendRequest` |
| 群和频道 | `getGuild`、`getGuildList`、`getChannel`、`getChannelList`、`createChannel`、`updateChannel`、`deleteChannel`、`createDirectChannel` |
| 群成员管理 | `getGuildMember`、`getGuildMemberList`、`muteGuildMember`、`kickGuildMember`、`muteChannel` |
| 申请和角色 | `handleGuildRequest`、`handleGuildMemberRequest`、`getGuildRoleList`、`setGuildMemberRole`、`unsetGuildMemberRole` |
| 表情回应和菜单 | `createReaction`、`deleteReaction`、`getReactionList`、`updateCommands` |

列表方法通常返回 `{ data, next? }`，把 `next` 传给下一次调用以翻页；禁言时长单位为毫秒。完整签名见 [Bot 类型](../packages/plugin-sdk/src/universal.ts)。

### 平台独有的接口：bot.internal

没有通用方法的能力走 `bot.internal`，推荐 `internalOf(bot, platform)` 获得对应类型，平台不匹配时返回 `undefined`：

#### NTQQ

NTQQ 的 `bot.internal` 直接挂载原生能力分组（如 `messages`、`groups`、`files` 等）。使用 `internalOf(session.bot, 'ntqq')` 获取接口；需要原生分组的完整 TypeScript 签名时，通过纯类型导入 `@luckylillia-dev/plugin-nt-protocol/native` 扩展 `NTQQNativeAPI`（不会触发协议启动）：

```ts
import { internalOf } from '@luckylillia-dev/plugin-sdk'
import type {} from '@luckylillia-dev/plugin-nt-protocol/native'

const internal = internalOf(session.bot, 'ntqq')
if (internal && session.guildId) {
  const msg = await internal.messages.getSingleMsg({ chatType: 2, peerUid: session.guildId }, 42)
}
```

- 优先使用[通用管理方法](#通用管理方法)，没有对应标准方法时再调用原生能力分组。
- 需启用并登录 `@luckylillia-dev/plugin-nt-protocol`，无需安装或开启 OneBot 对外传输插件。
- **已弃用的 OneBot 兼容方法：** `bot.internal` 根上仍保留旧版驼峰化 OneBot 11 action（如 `setGroupCard`、`sendGroupNotice`、`ocrImage` 等，参数为 OneBot 字段对象，返回 action 的 `data`），已在 [SDK internal](../packages/plugin-sdk/src/internal.ts) 中标记 `@deprecated`，且不通过 Satori `/v1/internal/` 暴露。

#### 官方机器人

官方 `qq` 的 `internal`（`QQInternal`）按开放平台接口划分为 `group`（`QQGroupInternal`：群聊、单聊、富媒体素材、菜单与面板等 `/v2` 接口）和 `guild`（`QQGuildInternal`：频道、子频道、频道私信等接口）两个分组，按方法签名传位置参数（根上保留已弃用的兼容别名）。原始平台事件通过 `bot/event` 的 `internal` 类型提供，`event._type` 为平台事件名，`event._data` 为原始数据。

标准 `Bot` 方法直接接收上述资源 ID；仅调用原始 `internal` 接口时需要去掉 `qqguild:` 前缀，例如查询频道接口权限：

```ts
import { internalOf } from '@luckylillia-dev/plugin-sdk'

const qq = internalOf(session.bot, 'qq')
if (qq && session.guildId?.startsWith('qqguild:')) {
  const guildId = session.guildId.slice('qqguild:'.length).split('_')[0]
  const permissions = await qq.guild.getGuildApiPermissions(guildId)
}
```

### Satori 账号与扩展命名

Satori 的 `login.platform` 使用账号的内部平台名（如 `ntqq`、`qq`、`telegram`），`login.adapter` 为 `luckylillia-<platform>`。HTTP `login.get`、WebSocket `READY` 的 `logins`、登录事件及普通事件均采用这套命名；HTTP 请求头使用 `Satori-Platform: ntqq` 和 `Satori-User-ID: <QQ号>` 选择 NTQQ 账号。

Satori 收发边界的扩展元素与属性以 adapter 命名，例如 `<luckylillia-ntqq:ark>`、`<luckylillia-qq:markdown>`，NTQQ 的 `<face>` 元素带 `platform="ntqq"`。宿主和本地插件内部仍使用 `ntqq:ark`、`qq:markdown` 等短前缀，转换仅发生在 Satori 边界。

> **迁移提示：** 旧的 `Satori-Platform: llonebot`（返回 403）、`llonebot:*` / 内部平台前缀元素以及 `<face platform="llonebot">`（返回 400）均已移除，旧客户端配置需迁移至 `ntqq` 与 `luckylillia-<platform>:*`。

### Satori 内部接口

Satori 客户端通过 `POST /v1/internal/<路径>` 调用平台原生接口，与标准接口一样需携带 Satori token 以及 `Satori-Platform`、`Satori-User-ID` 请求头。

未被插件接管的路径会调用对应账号 `bot.internal` 中某个分组的方法：`POST /v1/internal/<分组>/<方法>`（也可写作 `<分组>.<方法>`），请求体为按位置传入的参数数组（单个对象视为唯一参数，空请求体表示无参）。成功时返回结果 JSON，账号不存在返回 403，方法不存在返回 404，非 JSON 请求体返回 400，方法抛错返回 500。仅分组内方法可调用（如 NTQQ 的 `messages`、`files`、`groups` 和 QQ 官方机器人的 `group`、`guild`），`bot.internal` 根上已弃用的兼容方法不可通过该接口调用。

```http
POST /v1/internal/messages/getSingleMsg
Authorization: Bearer <token>
Satori-Platform: ntqq
Satori-User-ID: 123456

[{ "chatType": 2, "peerUid": "987654" }, 42]
```

插件可通过 `ctx.satori.internal(名称, 处理函数)`（类型定义需要 SDK `^1.1.0`）接管 `/v1/internal/<名称>` 下的全部路径，优先级高于上述 `bot.internal` 转发。处理函数与 [`webuiServer.route()`](webui.md#后端接口与鉴权) 相同，接收完整 URL 和任意请求方法（使用 Hono 时设置 `basePath('/v1/internal/<名称>')`）；Satori 校验 token 后原样转发请求及账号头。路由随插件卸载自动移除，名称仅允许单段路径且不可重名。如需在 Satori 上继续使用 `/v1/internal/onebot11/<action>`，安装 `@luckylillia-dev/plugin-satori-onebot11` 即可。

```ts
import type { Context } from '@luckylillia-dev/plugin-sdk'

export const inject = ['satori']

export function apply(ctx: Context) {
  ctx.satori.internal('my-plugin', {
    fetch(request) {
      const { pathname } = new URL(request.url)
      if (pathname !== '/v1/internal/my-plugin/ping') return new Response('not found', { status: 404 })
      return Response.json({ pong: true })
    },
  })
}
```
