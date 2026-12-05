# 排错与参考

## 排错

| 现象 | 检查方向 |
|---|---|
| npm 找不到 SDK | 确认包名为 `@luckylillia-dev/plugin-sdk`，或本地联调配置 `file:` 开发依赖 |
| 缺 SDK `/testing` 导出 | 在 Bot 根目录运行 `npm run build:sdk`，避免读取旧 `lib` |
| 测试找不到用例 | 保留插件的 `vitest.config.ts`，避免继承父项目配置 |
| 插件扫描不到 | 检查目录、`llbot` 清单、入口和构建产物 |
| 等待依赖 | 核对 `llbot.dependencies` 是否已安装且版本匹配，再检查 `inject`、`required` 和提供者状态 |
| 指令不响应 | 检查 `commands` 依赖、前缀、生效范围、前置中间件及统一的「指令」行顺序 |
| 官方群不匹配 | 检查订阅权限与 @，使用 `stripped.content` |
| 跨 Bot 数据混用 | 身份键包含 `sid`，不要只用 `userId` 或 `selfId` |
| 发送失败 | 检查在线状态、平台权限、媒体格式、`referrer` 和主动额度 |
| 配置保存无效 | 查看校验错误和运行日志；自定义设置页需显式调用 `save()` |
| 密钥留空仍存在 | 留空会保留旧值，需点击「清空」后保存 |
| 页面或插槽不显示 | 检查入口路径、插件运行状态、插槽声明、`id`/`match` 及模块报错 |
| React Hook 报错 | 确认 React 和 SDK 已设为 `external` |
| 插件样式缺失 | 宿主不扫描插件 Tailwind，改用语义 class、局部 CSS 或 `@scope` 受管样式 |
| 停用仍有后台任务 | 检查定时器、连接和在途请求是否已通过 `ctx.effect` 清理 |
| 改插件重启整个 Bot | 确认 `tsx` 已通过 `--exclude` 排除插件目录 |
| 本机运行、市场安装失败 | 检查 `files`、依赖（含非可选 `peerDependencies`）、安装脚本与静态资源 |

## 示例与参考

- SDK 源码：[总导出](../packages/plugin-sdk/src/index.ts)、[清单](../packages/plugin-sdk/src/manifest.ts)、[消息类型](../packages/plugin-sdk/src/universal.ts)、[指令](../packages/plugin-sdk/src/commands.ts)、[平台内部接口](../packages/plugin-sdk/src/internal.ts)、[HTTP](../packages/plugin-sdk/src/http.ts)、[存储](../packages/plugin-sdk/src/storage.ts)、[Satori](../packages/plugin-sdk/src/satori.ts)、[WebUI](../packages/plugin-sdk/src/webui.ts)、[测试类型](../packages/plugin-sdk/src/testing.ts)
- [最小可运行插件](README.md#最小可运行插件)、[带配置和指令的示例](getting-started.md#带配置和指令的示例)：完整源码与开发流程
- [WebUI 扩展](webui.md#扩展-webui)：自定义配置界面、页面、字段与插槽
- [echo 测试夹具](../test/fixtures/plugins/echo/src/index.ts)、[hello 测试夹具](../test/fixtures/plugins/hello/src/index.ts)：消息中间件、定时器与热重载验证
- 主题示例：[主题清单](../test/fixtures/plugins/theme/package.json)、[前端入口](../test/fixtures/plugins/theme/client/index.js)

普通插件只通过 SDK 使用宿主能力，不直接导入 Bot 仓库的内部实现。
