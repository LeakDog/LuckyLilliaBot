# 扩展 WebUI

只需要自动配置表单时，在后端导出 `Config` 即可。要增加页面、Dashboard 卡片、自定义配置编辑器或表单控件，再为插件编写浏览器模块。

前后端示例都把上下文参数命名为 `ctx`，但它们运行在不同位置，提供的 API 也不同：

| 上下文 | 导入来源 | 用途 |
|---|---|---|
| 后端 `Context` | `@luckylillia-dev/plugin-sdk` | 使用 `ctx.bots` 等服务、读写文件、注册 HTTP 接口 |
| 前端 `WebUIContext` | `@luckylillia-dev/plugin-sdk/webui` | 注册页面和插槽，通过 SDK 或 HTTP 获取后端数据 |

两者由宿主传给各自的 `apply(ctx)`；React 组件通过 `usePluginContext()` 获取前端上下文。前后端相互隔离，例如 `useBots()` 仅返回用于展示的账号信息，发送消息等操作需通过后端 HTTP 接口完成。

## 页面与入口

在 `package.json` 的 `llbot.webui` 中声明浏览器入口，例如：

```json
{
  "llbot": {
    "webui": "webui/index.js"
  }
}
```

以下内容可直接保存为 `webui/index.js`，不需要打包。前端入口默认导出 `apply(ctx)`，由它注册页面：

```js
import { createElement } from 'react'
import { SchemaSettings, useBots } from '@luckylillia-dev/plugin-sdk/webui'

function BotsPage() {
  const bots = useBots()
  if (bots === null) return createElement('p', null, '正在读取账号…')
  return createElement('div', { className: 'card', style: { padding: 20 } },
    bots.length ? bots.map(bot => createElement('p', { key: bot.sid },
      bot.sid + ' · 状态 ' + bot.status,
    )) : createElement('p', null, '尚无已注册的账号'),
  )
}

/** @param {import('@luckylillia-dev/plugin-sdk/webui').WebUIContext} ctx */
export default function apply(ctx) {
  ctx.page({ id: 'bots', title: '账号列表', icon: 'users', component: BotsPage })
  ctx.page({ id: 'settings', title: '示例设置', component: SchemaSettings, settings: true })
}
```

界面的显示条件取决于注册方式：

| 注册方式 | 何时显示或可用 |
|---|---|
| `ctx.page({ id, title, component, icon?, order?, header? })` | 插件启用时列入侧边栏；未运行时，页面内容换成等待或错误原因 |
| `ctx.page({ ..., settings: true })` | 后端未运行时也能配置；停用后从侧边栏移除，但配置弹窗仍可打开它 |
| `ctx.slot(name, contribution)` | 插件运行时显示贡献 |
| `ctx.declareSlot(name, declaration)` | 声明自己界面中供其他插件扩展的位置 |
| `ctx.config(Editor)` | 替代配置弹窗的自动表单，插件停用时也能配置 |
| `ctx.field(role, Field)` | 模块加载后，相应 `role` 字段使用该控件 |

一个包共享一个前端模块。`usePluginStatus()` 和 `usePluginConfig()` 默认面向该包的第一个条目，不会自动提供多条目选择器。为多个条目做业务界面时，需要自行设计条目选择和对应接口；每个后端条目不会自动生成一个页面实例。

## 界面加载

第三方 WebUI 模块随插件启用自动加载。打开停用插件的配置弹窗时，也会按需加载它的模块，以便使用自己的配置编辑器或设置页。模块加载失败时，配置弹窗回退到通用表单。

卸载插件或删除它的 WebUI 入口后，模块注册的页面、插槽、编辑器和字段控件会被移除。

界面布局偏好保存在 Bot 实例的 `plugins.json` 中，同一实例的不同浏览器共享这些设置。页面排序和插槽显示偏好的入口分别见[页面布局与侧边栏](#页面布局与侧边栏)和[插槽](#插槽)。

## 页面布局与侧边栏

`page.id` 在包内唯一，实际地址为 `#<包名>:<id>`。`ctx.pageHref(id, { fullscreen: true })` 生成不带侧边栏及标题的独立页面地址；组件用 `usePageView().fullscreen` 判断布局。`header` 是宽屏页面上方的标题区域，插件未运行时不渲染。

侧边栏的 `order` 从小到大排列，默认 `100`；同位置按插件名排序。常用参考位置如下：

| 页面 | `order` |
|---|---|
| 状态面板（Dashboard） | `0` |
| NTQQ（独立插件） | `5` |
| 适配器及其他协议设置（如 Satori `11`、QQ 官方机器人 `14`） | `10`–`14` |
| 日志 | `20` |
| 指令、消息处理顺序 | `35` |
| 代理 | `36` |
| 插件 | `40` |
| WebQQ（独立插件） | `50` |
| 实例管理（管理器模式） | `850` |
| 页面设置 | `900` |
| 关于 | `1000` |

用户在 **页面设置 → 侧边栏** 中调整顺序和隐藏，用户设置的位置优先于插件的 `order`。隐藏不阻止通过页面地址或配置弹窗打开页面；没有指定 hash 时，打开侧边栏第一项。

第三方插件卡片的齿轮始终打开配置弹窗，生效范围和已有实例都在这里管理。注册设置页后，弹窗中的自动表单换成「打开设置页」。内置插件的齿轮可直接跳到自己的设置页。

WebUI 自身是内置插件 `builtin:webui`，主题、侧边栏、访问设置和退出入口均在「页面设置」（`#webui`）中（侧边栏隐藏后仍可从插件卡片打开）。用户在「页面设置 → 主题与外观」开启「低占用模式」时会关闭背景模糊与 CSS 动画，编写自定义样式时无需假设动态壁纸始终开启。

## 前端 SDK

从 `@luckylillia-dev/plugin-sdk/webui` 导入以下 Hook 和组件，完整类型见 [webui.ts](../packages/plugin-sdk/src/webui.ts)。

**读取状态和控制布局：**

| Hook | 返回内容 |
|---|---|
| `usePluginContext()` | 当前插件的前端 `WebUIContext` |
| `usePluginStatus()` | 当前包第一个条目的 `disabled`、`state`、`error`、`notice` 等；未加载时为 `undefined` |
| `usePlugins()` | WebUI 列出的全部条目；未加载时为 `null` |
| `useBots()` | 账号的 `sid`、`platform`、`selfId`、`status`、`name`、`avatar`；未加载时为 `null`，宿主约每 5 秒更新 |
| `usePluginConfig()` | 配置草稿、schema、错误和保存操作 |
| `useTheme()` | 当前主题与亮暗模式状态及 `select()`、`setMode()` 控制方法 |
| `usePageView()` | 当前页面是否以 `fullscreen` 模式打开 |
| `useSidebar()` | 侧边栏的 `collapsed` 状态和 `setCollapsed` |
| `useSlotMatches(name)` | `keyed` 插槽当前可用的键 |

**复用界面组件：**

| 组件 | 用途 |
|---|---|
| `SchemaForm` | 自动表单，可用 `fields` 限定顶层字段 |
| `SchemaSettings` | 包含插件标题、说明、表单和保存按钮的设置页 |
| `SelectInput` | 统一样式的下拉框 |
| `HostInput` | 监听地址输入，与 `role('host')` 相同 |
| `PathInput` | Bot 所在机器的路径输入及浏览 |
| `DurationInput` | 以天、时、分、秒编辑时长，保存单位为秒 |
| `StatusNotice` | 插件页顶部提示，可带 `action` 和本插件的目标 `page` |
| `Slot` | 渲染已声明的插槽 |
| `Icon` | 显示支持的 lucide 图标，接受 `name`、`size`、`className` |
| `PluginIcon` | 与插件页一致的插件图标块（优先包内图片，失败或缺失时回退 lucide 图标） |
| `PluginMetaRow` | 与插件页卡片一致的分类、作者、npm 与仓库链接元数据行 |
| `Lightbox` | 图片放大查看，支持左右键、Esc 关闭及加载失败提示 |

`StatusNotice` 放在插件自己的页面，宿主没有插件专用的全局提示栏。`Lightbox` 接受 `images`（`{ url, caption? }[]`）、`index`、`onIndex` 和 `onClose`。表单组件的参数见下一节。

## 自定义配置与字段

### 选择配置界面

| 需求 | 用法 | 保存由谁负责 |
|---|---|---|
| 直接使用完整设置页 | `ctx.page({ ..., component: SchemaSettings, settings: true })` | `SchemaSettings` |
| 自己编写设置页 | 页面组件调用 `usePluginConfig()` | 页面调用 `config.save()` |
| 替换配置弹窗里的表单 | `ctx.config(Editor)` | 宿主配置弹窗 |
| 只替换某一类字段控件 | `ctx.field(role, Field)` | 所在的表单或页面 |

`SchemaSettings` 支持以下参数：

- `fields`：只显示指定的顶层字段。
- `sections: [{ title, fields, collapsed?, description? }]`：按组显示字段。`description` 是标题旁的说明文字，折叠后仍可见。
- `links: [{ label, href }]`：标题旁的链接。
- `children`：表单下方的内容，可以是节点，也可以是接收配置状态的函数。

### 自己编写设置页

`usePluginConfig<T>()` 返回 `value`（加载前为 `null`）、`setValue`、`schema`、`error`、`errors`、`saving`、`save` 和 `clearSecret`。`setValue()` 只修改草稿，调用 `save()` 才提交：

```tsx
import { usePluginConfig } from '@luckylillia-dev/plugin-sdk/webui'

export function SettingsPage() {
  const config = usePluginConfig<{ greeting: string }>()
  if (config.value === null) return <p>{config.error || '正在读取配置…'}</p>
  return <div>
    <input className="input-field" value={config.value.greeting}
      onChange={event => config.setValue({ greeting: event.target.value })} />
    {config.errors.greeting && <p>{config.errors.greeting}</p>}
    <button type="button" className="btn-primary" disabled={config.saving}
      onClick={() => void config.save()}>保存</button>
  </div>
}
```

保存成功后，后端以新配置重启；失败时显示 toast 或字段错误。发生 revision 冲突时重新加载配置，避免覆盖其他位置刚保存的内容。

`ctx.config(Editor)` 注册的是**配置弹窗内部**的编辑器，接收 `{ value, onChange, schema, defaults, errors }`。编辑器只负责编辑并调用 `onChange()`，提交和后端 `Config` 校验仍由宿主弹窗完成；`value` 已补齐默认值，`errors` 以 `a.b` 路径为键（根路径为 `''`）。

### 常用输入组件

- `SelectInput`：`options` 为 `{ value, label }[]`，使用 `===` 比较选项值。`placeholder` 默认是「请选择」，`className` 加在按钮上。下拉框使用该组件，避免原生 `<select>` 的系统菜单样式。
- `PathInput`：`select: 'directory'` 选目录，默认选文件；`accept: ['.exe']` 限定扩展名，弹窗仍允许显示所有文件；`start` 指定值为空时的初始路径。它调用受保护的 `/api/fs/list`，只列 Bot 所在机器上的文件名。浏览器自身的文件对话框指向浏览器所在机器，不能代替该组件。
- `DurationInput`：`maxDays` 默认 `1`，设为 `0` 去掉天数；`showSeconds: false` 隐藏秒。它保存的单位是**秒**，而 schema 的 `role('ms')` 保存**毫秒**，使用时需要换算。

### 自定义字段控件

下面的控件对应后端的 `Schema.string().role('color')`：

```tsx
import type { FieldProps, WebUIContext } from '@luckylillia-dev/plugin-sdk/webui'

function ColorField({ value, onChange, error }: FieldProps<string>) {
  return <label>
    <input type="color" value={value} onChange={event => onChange(event.target.value)} />
    {error && <span>{error}</span>}
  </label>
}

export default function apply(ctx: WebUIContext) {
  ctx.field('color', ColorField)
}
```

`FieldProps` 还提供 `meta`，包含 `description`、`default`、`role` 选项等。控件会影响所有使用该 `role` 的字段，命名应明确；内置的 `ms`、`table`、`radio`、`checkbox`、`secret`、`slider`、`textarea`、`host` 不能被覆盖。

## 主题与受管样式

### 注册主题与配色

主题也是第三方插件：`llbot.category` 写 `theme`，用 `llbot.webui` 指向浏览器入口，后端留空 `apply()` 即可。完整的免构建示例见[主题测试夹具](../test/fixtures/plugins/theme/package.json)。

```js
export default function apply(ctx) {
  ctx.theme.register({
    id: 'ocean', title: '海洋', description: '青蓝色界面',
    light: { tokens: { '--accent': '#0891b2', '--r-card': '12px' }, background: '#e8f7ff' },
    dark: { tokens: { '--accent': '#38bdf8', '--r-card': '12px' }, background: '#102030' },
  })
}
```

用户在「页面设置 → 主题与外观」选择主题（完整键为 `<包名>|<id>`），亮色、暗色、跟随系统独立控制，偏好保存在当前浏览器的 `llbot-theme` 中。插件未运行时自动回退默认主题并保留用户选择，重新启用后恢复；同包多实例时只要有一个实例运行即生效。

- **`tokens`**：亮暗模式各自对应的 CSS 自定义属性表（可为空对象）。优先覆写宿主语义变量：`--accent` / `--accent-strong` / `--accent-from` / `--accent-to` / `--accent-soft`、`--text-primary` / `--text-secondary` / `--text-muted` / `--text-hint`、`--r-card` / `--r-panel` / `--r-control`、`--font-ui`、`--glass-tint`（RGB 三元组）、`--glass-alpha-card` / `--glass-alpha-regular` / `--glass-blur-regular`。完整变量见 [tokens.css](../src/plugin/internal/service/webui/FE/styles/tokens.css)；令牌同时作用于根节点、portal 弹窗和玻璃材质的局部亮暗区域。
- **`background`**：CSS `background` 简写（渐变、纯色或 `url()`），设置后替换默认动态壁纸，省略则沿用宿主动态背景与亮度采样。包内图片通过 `ctx.asset('images/wallpaper.webp')` 解析（相对于入口模块所在目录，经已登录的 `/plugin-webui` 路由提供）。
- **`css`**：可选的主题附加样式表，仅在选中该主题且插件运行时生效；可结合根节点的 `[data-llbot-theme="<包名>|<id>"]` 限定选择器。

### 受管样式与 CSS `@scope`

- **组件样式**：用 `ctx.style(id, css)` 注册，随插件运行状态安装或移除（同 ID 更新会替换旧样式）。宿主不扫描插件的 Tailwind 类，普通组件样式请使用明确的类名前缀。
- **隔离工具类**：引入 Tailwind 等通用工具类时，传入 `{ scope: 'plugin', when: 'loaded' }`：宿主通过 CSS `@scope` 将样式限制在本插件组件及 `react-dom.createPortal` 渲染的弹窗内，避免 `.flex`、`.grid-cols-1` 等影响宿主外壳，同时将 `:root,:host` 令牌转为局部 `:scope`。`when: 'loaded'` 仅支持搭配 `scope: 'plugin'`，适用于插件停用时仍需渲染的配置页（普通全局样式默认 `when: 'active'`，停用时立即撤销）。
- **全局令牌覆盖**：`ctx.theme.overrideTokens(id, { light, dark })` 提供独立于主题选择的全局令牌覆盖层，后注册者优先，移除后恢复下层。

上述注册方法均返回清理函数，模块卸载或 `apply` 抛错时也会自动回收。不要在模块顶层手动插入 `<style>`，否则插件停用时无法随受管样式自动撤销。

### 主题状态与专属选项

组件调用 `useTheme()` 读取响应式 `{ mode, isDark, selected, active, background, themes, select, setMode }`（`select` 接收完整主题键或 `'default'`，`setMode` 接收 `'light' | 'dark' | 'auto'`）；入口模块可用 `ctx.theme.get()` 取快照或 `ctx.theme.select(id)` 切换本插件主题。

主题专属选项注册到 `settings.appearance` 插槽即可，宿主会在当前主题生效时将其放入默认折叠的「主题设置」面板中（组件返回 `null` 时隐藏面板）。

## 插槽

插槽是界面所有者显式开放的扩展位置。插件可以往插槽中注册组件，称为一项「贡献」。例如，下面的入口为 Dashboard 增加一张账号状态卡片：

```js
import { createElement } from 'react'
import { useBots } from '@luckylillia-dev/plugin-sdk/webui'

function OnlineCount() {
  const bots = useBots()
  return createElement('p', null, '在线账号：' + (bots?.filter(bot => bot.status === 1).length ?? 0))
}

/** @param {import('@luckylillia-dev/plugin-sdk/webui').WebUIContext} ctx */
export default function apply(ctx) {
  ctx.slot('dashboard.cards', {
    id: 'online-count', title: '账号状态', icon: 'users',
    size: 'normal', order: 100, component: OnlineCount,
  })
}
```

### 显示方式与可用位置

插槽的「基数」决定如何处理多个贡献，以及能否替换或包装原内容：

| 基数 | 行为 | 贡献参数 |
|---|---|---|
| `list` | 所有贡献按顺序显示 | `order` 小的在前 |
| `single` | 只显示优先级最高者，无贡献时显示默认内容 | `priority` 大的优先 |
| `keyed` | 为当前渲染的键选择一个贡献 | `match` 指定键，`priority` 决定优先级 |
| `chain` | 层层包装，排前面的在外层 | 按 `order` 排序，组件接收 `next` |
| `hoc` | 层层包装，排前面的在外层，报错时透传内部内容 | 按 `order` 排序，组件接收 `children`；可用 `match` 限定页面键 |

| 插槽 | 基数 | 组件收到的 props | 选项及外框 |
|---|---|---|---|
| `sidebar.header` / `sidebar.footer` | `list` | 无 | 侧边栏顶部 / 账号卡上方 |
| `page.header.actions` | `list` | `{ page: { key, owner, title, fullscreen } }` | 桌面标题右侧、移动端顶栏；全屏页面不绘制顶栏 |
| `page.content` | `hoc` | `{ page, children }` | 页面外框，可用 `match` 指定页面键；核心锁定页面不参与 |
| `settings.appearance` | `list` | 无 | 当前生效主题所属插件的专属选项；默认折叠的「主题设置」，无内容时隐藏 |
| `settings.sections` | `list` | 无 | 页面设置的附加卡片，选项 `title` 由宿主绘制 |
| `plugins.toolbar` | `list` | 无 | 统一插件页筛选栏的附加工具按钮 |
| `plugins.views` | `list` | `PluginsViewProps`：`{ configAction, showDetails }` | 必需 `title`，以紧凑工具按钮打开独立视图，可返回统一列表 |
| `plugins.catalog` | `list` | `PluginCatalogProps`：`{ loadCatalog, onChange }` | 提供目录数据和包操作，组件不绘制界面 |
| `plugins.install` | `list` | `{ onInstalled, disabled? }` | 宿主本地安装弹窗内的上传控件 |
| `plugins.card.actions` | `list` | `{ plugin }` | 每张卡片的附加按钮，组件自行筛选目标 |
| `dashboard.cards` | `list` | 无 | `title`、`icon`、`size`；状态面板绘制卡片和标题 |
| `dashboard.header` | `single` | 无 | 替换状态面板标题 |
| `webqq.chat.actions` | `list` | `{ chat }` | `chat` 含 `chatType`、`peerId`、`name` |
| `webqq.message.element` | `keyed` | `{ element, message? }` | `match` 为 NT 元素类型字符串；引用预览可能没有 `message` |
| `webqq.message.bubble` | `chain` | `{ message, next }` | 包装整个消息气泡 |

`dashboard.cards` 的 `size` 支持 `normal`、`wide`、`full`（约占 1/3、2/3 或整行，同行剩余空间按比例分配）；卡片和标题由状态面板绘制，贡献组件只需绘制内部内容。

### 贡献的标识、顺序与错误处理

- `id` 必填，在本插件的同一插槽中唯一且跨版本保持稳定。
- `label` 用于界面展示与错误提示，默认取 `title`，其次取 `id`。
- `order` 默认 `100`，`priority` 默认 `0`。
- `keyed` 必须填写 `match`，例如 WebQQ 的 Markdown 元素是 `'14'`。

`chain` 组件不修改内容时直接返回 `next`，出错的层会被跳过；普通贡献各自包裹在错误边界中并提供重试按钮。组件返回 `null` 时外框一并隐藏。插槽未声明或任一方未运行时，贡献不显示。

状态面板已为 `dashboard.cards` 开启卡片管理：点击状态面板插件卡片的齿轮即可调整顺序、显隐或恢复默认，保存后立即写入当前实例的界面偏好。自定义插槽如何支持这一功能见[声明自己的插槽](#声明自己的插槽)。

### WebQQ 提供的数据

WebQQ 插槽的 props 使用以下专用数据结构，不是后端 `Session`：

| 类型 | 内容 |
|---|---|
| `WebQQChat` | `chatType`：`1` 私聊、`2` 群、`100` 临时会话；`peerId` 是好友或群 ID，另有 `name` |
| `WebQQMessage` | `msgId`、`msgSeq`、`chatType`、`peerId`、`senderUin`、`senderName`、`time`、`text`、`self`；`time` 单位为秒 |
| `WebQQElement` | 保留原始 `elementType` 及对应的 NT 字段 |

### 高级：扩展插件管理页

如需编写插件市场等深度集成插件管理页的扩展，可通过以下 `plugins.*` 插槽和辅助组件接入宿主统一列表：

- **`plugins.catalog`（数据源）**：组件返回 `null`。`loadCatalog` 仅在用户浏览「未安装」或「全部插件」时为 `true`，提供者应按需拉取目录，在 `useEffect` 中调用 `onChange(state)` 发布 `PluginCatalogState`（卸载时传入 `null`）。快照包含目录 `items`（`PluginCatalogItem`，继承 `PluginDetailsSource` 并附加精确 `version`、`category`、`repository`、`builtin`）、已安装包 `installed`、更新信息 `updates`、各状态字段、`busy`、任务进度 `progress?: Record<string, PluginPackageProgress>`，以及 `retry()`、`refresh()`、`install(name, version)`、`update(name)`、`uninstall(name, options?: { keepConfig?: boolean })`（三个包操作返回 `Promise<boolean>`；省略 `keepConfig` 按 `false` 处理）。
- **`plugins.install`（本地安装上传区）**：渲染在「本地安装」弹窗的插件目录与扫描按钮下方，上传成功后调用 `onInstalled()` 交由宿主刷新列表并定位。
- **`plugins.views`（独立工具视图）**：接收 `PluginsViewProps`：
  - `configAction(id)`：按 `usePlugins()` 中的条目 ID（非 npm 包名）返回 `{ open(): void; label: string }` 或 `undefined`，打开宿主配置弹窗或设置页。
  - `showDetails(source)`：以 `PluginDetailsSource`（必填 `name`、`title`，可选 `version`、`description`、`author`、`icon`、`iconUrl`、`screenshots` 和异步 `load()`）打开宿主详情弹窗。提供 `load()` 时返回 `PluginDetailsContent`（`{ markdown?, base, screenshots }`，`base` 为相对图片路径的 URL 基准目录，带结尾斜杠），详情展示规则见[图标与详情素材](publishing.md#图标与详情素材)。
- **`PluginMetaRow` 与 `PluginIcon`**：从 `@luckylillia-dev/plugin-sdk/webui` 导入，用于复用宿主卡片的图标和元数据行。

## 声明自己的插槽

希望其他插件扩展自己的页面时，使用 `<插件>.<位置>` 命名插槽，向 `SlotMap` 合并类型，并在页面中用 `Slot` 渲染：

```tsx
import { Slot, type WebUIContext } from '@luckylillia-dev/plugin-sdk/webui'

interface Item { id: string; title: string }

declare module '@luckylillia-dev/plugin-sdk/webui' {
  interface SlotMap {
    'my-plugin.item.actions': { props: { item: Item }; options: {} }
  }
}

function ItemPage() {
  const item = { id: 'demo', title: '示例条目' }
  return <div>
    <span>{item.title}</span>
    <Slot name="my-plugin.item.actions" props={{ item }} />
  </div>
}

export default function apply(ctx: WebUIContext) {
  ctx.declareSlot('my-plugin.item.actions', {
    title: '条目按钮', description: '每个条目旁的按钮', cardinality: 'list',
  })
  ctx.page({ id: 'items', title: '条目', component: ItemPage })
}
```

`Slot` 的显示选项：

- `children`：提供默认内容。
- `wrap(element, { id, plugin, options })`：绘制每项贡献的外框；`chain` 不使用 `wrap`。
- `match`：渲染 `keyed` 插槽时指定当前键。
- `props`：传给贡献组件的数据。`chain` 的 props 类型包含 `next: unknown`，但渲染 `Slot` 时不必传入 `next`。

`useSlotMatches(name)` 列出 `keyed` 插槽当前有贡献的键。每项贡献使用来源插件的前端上下文，并有独立的错误边界。

声明 `list` 插槽时可设置 `configurable: true`，宿主会在**声明者的插件配置弹窗**中提供该插槽的排序、显隐和恢复默认，保存后立即生效。

## 后端接口与鉴权

前端需要读取业务数据或执行操作时，在后端注入 `webuiServer`，用带 `fetch` 方法的对象注册 HTTP 接口：

```ts
import { Context } from '@luckylillia-dev/plugin-sdk'

export const inject = ['webuiServer']

export function apply(ctx: Context) {
  ctx.webuiServer.route('/api/my-plugin', {
    fetch(request) {
      const url = new URL(request.url)
      if (url.pathname !== '/api/my-plugin/stats' || request.method !== 'GET') {
        return Response.json({ success: false, message: 'not found' }, { status: 404 })
      }
      return Response.json({ success: true, data: { count: 42 } })
    },
  })
}
```

处理函数接收完整 URL。使用 Hono 时应设置 `basePath('/api/my-plugin')`，或通过 `route(prefix, app)` 匹配完整路径。路由随插件卸载，也可调用注册时返回的函数提前移除。

`/api/` 下的接口自动受 WebUI 登录保护。对外提供 Webhook 时，用 `{ public: true }` 挂到 `/api/` **之外**（例如 `/my-plugin/webhook`），并自行校验请求签名或密钥。

前端组件通过 `usePluginContext()` 获取 `ctx` 来调用后端接口：

```tsx
const ctx = usePluginContext()
const stats = await ctx.api<{ count: number }>('/api/my-plugin/stats')
```

前端 `ctx` 提供的常用方法：

| API | 用途 |
|---|---|
| `ctx.api<T>(path, { method?, body? })` | 携带 WebUI 登录，返回响应 `{ success, data }` 中的 `data` |
| `ctx.fetch(path, init?)` | 携带登录的原始 `fetch`，用于二进制、上传、流和自定义错误 |
| `ctx.url?.(path)` | 为公开路由或静态资源（如 `/my-plugin/asset.png`）补上当前实例的路径前缀，不附带登录 token；兼容旧宿主可写 `ctx.url?.(path) ?? path` |
| `ctx.authUrl(path)` | 为图片、视频、下载等不能设置请求头的位置生成带前缀和鉴权的 URL |
| `ctx.events(path, listeners)` | 订阅 SSE，按事件名回调，返回关闭函数 |
| `ctx.toast(message, type?)` | 显示 `success`、`error` 或 `warning` 提示，默认 `success` |
| `ctx.pageHref(id, options?)` | 生成本插件页面的 URL |

多实例统一网关模式下，各实例页面运行在 `/i/<实例名>/` 前缀下，上述方法会自动补齐前缀（访问自定义公开路径请使用 `ctx.url?.(path) ?? path`，避免写死根路径）。由于多个实例共用同一个 origin，需要按实例隔离的 `localStorage` / `sessionStorage` 需自行区分键名。路由自行返回的 `401`/`403` 会直接传给调用方，仅 WebUI 自身鉴权拒绝时触发登录弹窗。组件创建的 SSE 订阅应在 `useEffect` 清理函数中关闭。

## 打包、样式和文件边界

### 共享依赖与构建

宿主通过 import map 提供 `react`、`react/jsx-runtime`、`react-dom` 和 `@luckylillia-dev/plugin-sdk/webui`。打包时四者必须设为 `external`，避免混入另一份 React 导致 Hook 错误；其他依赖可以打包：

```ts
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    outDir: 'webui',
    lib: { entry: 'client/index.tsx', formats: ['es'], fileName: () => 'index.js' },
    rollupOptions: {
      external: ['react', 'react/jsx-runtime', 'react-dom', '@luckylillia-dev/plugin-sdk/webui'],
    },
  },
})
```

TSX 工程还需要 React 类型和 JSX 编译配置，例如 `jsx: 'react-jsx'`。前后端可以使用独立的 `tsconfig`。简单模块可以使用 `createElement` 免构建；需要代码拆分时可用 `React.lazy`，宿主已提供 `Suspense`。

`llbot.webui` 入口所在的**整个目录及子目录**都会提供给已登录 WebUI 的浏览器。前端产物独立放在 `webui` 中，不与后端代码、数据、密钥混放。

### 样式与资源清理

可复用宿主的语义 class：`card`、`btn-primary`、`btn-glass`、`input-field`、`switch-toggle`、`text-theme`、`text-theme-secondary`、`text-theme-muted`、`text-theme-hint`，颜色使用 `var(--accent)` 等主题变量。宿主不扫描插件源码的 Tailwind 类，其他布局可用内联 `style` 或局部 CSS。

只在自身页面和已声明插槽内渲染，不要修改宿主 DOM；弹层可 portal 到 `body` 并在卸载时清理。优先复用 `useBots()` 和 `usePlugins()`，自有轮询建议不快于 5 秒。

前端入口可返回清理函数。热重载会撤销旧注册并重新导入，无需刷新页面；入口抛错时会回滚本次注册，渲染错误仅影响对应区域并可在插件卡片查看。

### 在宿主中验证

建议覆盖以下状态：启用后自动加载、配置保存、后端未运行时的设置页、错误提示、停用与热重载。

这些验证不需要登录 QQ：未安装 NTQQ 协议时，宿主、WebUI 和插件管理照常运行。用 `npm run dev -- --plugin-dir <插件目录> --plugin-hmr` 启动源码 Bot 即可调试；需要账号数据的界面可用浏览器拦截接口返回 mock 数据。
