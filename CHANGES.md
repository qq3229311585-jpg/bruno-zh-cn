# 改动清单

基于官方 Bruno **v4.4.0**。每处改动一条记录，写清目的、碰了官方的哪些文件和重做方法。
升级到新版本时，按这份清单把改动重新做到新版上，不要只依赖补丁能不能直接套上。

「官方改动频率」是 2026-12-02 统计的该文件近 60 天提交数，用来估计升级时冲突的可能性。

## 条目格式

```
### zh-NNN 标题（状态）
- 目的：为什么要改
- 做了什么：具体改动
- 新增文件：我们自己加的文件，升级时原样带过去
- 碰了官方文件：文件、改了哪里、官方改动频率
- 重做方法：补丁套不上时，按这里的意图手工重做
- 验证：怎么确认改动生效
```

## 已有改动

### zh-001 简体中文界面翻译（已完成）
- 目的：界面文字全部写死在官方代码里，没有现成翻译文件。
- 做了什么：渲染进程最先加载翻译模块，监听界面文字，按词典整串精确匹配后替换；顶部菜单栏在主进程里构建，直接改标签；响应面板加一个类名，用来区分“响应头”和“请求头”。
- 新增文件：`packages/bruno-app/src/i18n-zh/`（`index.js` 逻辑、`dict.js` 手工词条、`dict-all.js` 批量词条、`patterns.js` 带数量的句子）、`scripts/zh-extract-strings.js`。
- 碰了官方文件：
  - `packages/bruno-app/src/index.js`：第一行加 `import './i18n-zh';`（近 60 天 0 次）
  - `packages/bruno-app/src/components/ResponsePane/index.js`：根元素加类名 `response-pane`（4 次）
  - `packages/bruno-electron/src/app/menu-template.js`：菜单标签改中文，`role` 项补 `label`（1 次）
- 重做方法：
  1. 新增文件原样带过去。
  2. 上面三处按描述手工加。
  3. 用 `scripts/zh-extract-strings.js` 列出新版新增的英文并翻译。
  4. 对照“检查清单”逐页看。
- 验证：见下面的“升级后检查清单”。
- 已知取舍：弹出提示、系统对话框、“关于”窗口、“What's New”内容未翻译；表格内容、编辑器、文档正文和用户命名的内容故意不翻译。

### zh-002 独立打包为 Bruno ZH（已完成）
- 目的：和官方版并存，设置数据分开，本机自签名，不抢官方版的链接。
- 做了什么：单独的 appId 和产品名；只生成 arm64 的 `.app`；ad-hoc 签名；版本号写成 4.4.0；不再注册 `bruno://` 协议。
- 新增文件：`packages/bruno-electron/electron-builder-config.zh.js`（在官方配置上覆盖）、`scripts/build-zh-mac.sh`。
- 碰了官方文件：
  - `packages/bruno-electron/src/index.js`：删掉启动时的 `removeAsDefaultProtocolClient` 和 `setAsDefaultProtocolClient`（8 次，**冲突风险最高**）
  - `packages/bruno-app/package.json`：`version` 从 `2.0.0` 改成当前官方版本号（用于状态栏显示）
- 重做方法：先确认官方版本号如何注入；协议注册那段位置可能变，按“让这个构建不接管 `bruno://`”的意图改。
- 验证：状态栏版本号正确；官方版若还装着，`bruno://` 链接仍由官方版打开。

### zh-003 AI 对话去掉标题分隔线和滚动条（已完成）
- 目的：AI 对话里标题下的横线和侧边竖向滚动条视觉上多余。
- 文件：`packages/bruno-app/src/components/AiChatSidebar/StyledWrapper.js`（h1–h6 去掉 `border-bottom`；消息容器隐藏滚动条）。
- 重做方法：官方若改了该样式文件，按“去掉标题底线、隐藏消息容器滚动条”的意图重做。

### zh-004 AI 对话匀速逐字输出（已完成）
- 目的：流式回复按固定 18 字/秒匀速跳出，网络一团一团到达也不一次冒出；边出边渲染 Markdown；用户往上翻时不拽回底部。
- 新增目录：`packages/bruno-app/src/components/AiChatSidebar/Typewriter/`（`pacing.js`、`useTypewriter.js`、`appendOnly.js`、`index.js` 及两个 spec）。
- 碰了官方文件：`AiChatSidebar/index.js`（回复渲染包进 `TypewriterMessage`、滚动跟随逻辑、停止按钮、历史消息改用 `MarkdownHtml`）、`AiChatSidebar/StyledWrapper.js`（逐字动画样式）。
- 要点：React 19 按引用比较 `dangerouslySetInnerHTML`，每次渲染都会重写 DOM，会让历史消息每帧重建而闪烁，所以历史消息的 Markdown 一律走按内容缓存的 `MarkdownHtml`。
- 重做方法：整目录复制 `Typewriter/`，再按上面三处接入 `index.js`。
- 验证：发一条长回复，字匀速出现、无整块闪动、往上滚动不被拽回、点“停止”立即结束。

### zh-005 状态码按百位着色并做成胶囊（已完成）
- 目的：官方 `StatusCode` 里 `classnames` 对象键名重复，只有 5xx 有颜色，3xx/4xx 全是灰字。
- 文件：`ResponsePane/StatusCode/index.js`、`StyledWrapper.js`（按百位取 `theme.status.{info,success,warning,danger}`，2xx 绿、1xx/3xx 蓝、4xx 橙、5xx 红，胶囊底色）。
- 重做方法：官方若已修复就不用做；否则按“百位数→状态色”重写这两个文件。gRPC/WS 的状态码组件有同类写法，本次未改。

### zh-006 请求方法颜色不撞色（已完成）
- 目的：亮色主题 POST 与 PATCH 同为紫色；暗色主题 PUT 与 PATCH 同为橙色；两个 vscode 主题 PUT 与 PATCH 同色。
- 文件：`themes/light/light.js`、`themes/dark/dark.js`、`themes/light/vscode.js`、`themes/dark/vscode.js` 的 `request.methods`；`draftColor` 在 light/dark 改为正文色。
- 取值：GET 绿、POST 蓝、PUT 橙、PATCH 紫、DELETE 红、OPTIONS 青绿、HEAD 粉。单色/调色板类主题本来无冲突，未动。

### zh-007 侧栏方法列定宽（已完成）
- 文件：`CollectionItem/RequestMethod/index.js`（不再截成 3 个字母）、`RequestMethod/StyledWrapper.js`（宽 54px 右对齐）、`CollectionItemRow/index.jsx`（没有折叠箭头的行补一个同宽空位）；`tests/mounting/tree-construction.spec.ts` 期望从 `DEL` 改为 `DELETE`。

### zh-008 请求区子标签分组（已完成）
- 文件：`ui/ResponsiveTabs/index.js`（新增 `children` 分组标签与 `overflowOnly` 属性）、`RequestPane/HttpRequestPane/index.js`（Params/Body/Headers/Auth 常驻；Vars/Script/Assert/Tests 进“脚本与测试”下拉；Docs/App/Settings 固定进“更多”）、`i18n-zh/dict.js`。
- 注意：原有 e2e 用例点 `responsive-tab-script` 等会失败，需要改成先点分组再选。

### zh-009 Body 类型分段按钮（已完成）
- 文件：`RequestPane/RequestBody/RequestBodyMode/index.js`、`StyledWrapper.js`（无/JSON/表单/文件并排，其余进“更多”）；`HttpRequestPane/index.js` 增加 `BodyPanel`，把它放在 Body 面板顶部。

### zh-010 / zh-012 / zh-013 / zh-014 / zh-015 地址栏（已完成，最终状态）
- 环境选择器放进地址栏最左边：`RequestPane/QueryUrl/index.js`、`GrpcQueryUrl/index.js`、`WsQueryUrl/index.js`（`WsQueryUrl/index.spec.js` 需 mock `EnvironmentSelector`）；同时删掉集合头部右上角那份：`RequestTabs/CollectionHeader/index.js`。
- 保存状态：软盘图标换成灰色文字“已保存 / 未保存 · Cmd + S”（`QueryUrl/index.js`、`StyledWrapper.js`，颜色用 `theme.colors.text.subtext0/1`）；生成代码仍是原来的 `</>` 图标。
- 地址栏描边/背景/聚焦样式由 Opus 设计（`QueryUrl/StyledWrapper.js`）。
- 发送按钮：试过“嵌进地址栏的浅橙底 + 下拉箭头”，用户不喜欢，已**还原为官方样式**（`SendButton/` 与 v4.4.0 完全一致）。

### zh-011 响应摘要条与空状态（已完成）
- 文件：`ResponsePane/index.js`（状态码/耗时/大小/格式/操作移到标签上方单独一行，不再依赖 `RIGHT_CONTENT_EXPANDED_WIDTH`）、`ResponsePane/StyledWrapper.js`、`ResponsePane/Placeholder/`（大图标和三行快捷键改为一行提示）。
- 注意：`tests/shortcuts/helpers.ts` 里对占位区三行快捷键的断言会失败。

### zh-016 AI 对话空状态重新排版（已完成）
- 目的：原来居中图标 + 折行胶囊“上重下空”。改为左对齐的小图标标题、说明、纵向建议卡片（序号 + 文字 + hover 显示 ↵），方案由 Opus 设计。
- 文件：`AiChatSidebar/index.js`（`renderEmptyState`）、`AiChatSidebar/StyledWrapper.js`（`.empty-state` 整段）。文字仍是英文原文，由运行时词典翻译。

### zh-017 请求没发出去时不显示耗时/大小（已完成）
- 目的：地址为空等情况下请求没发出去，没有状态码，响应栏只剩孤零零的 “0B”。
- 文件：`ResponsePane/index.js`（有 `response.status` 才渲染状态/耗时/大小那一组）；`i18n-zh/dict.js` 加 `Invalid URL`。
- 注意：`tests/utils/page/locators.ts` 里对 `response-pane-status` 的断言在无状态码时会找不到元素。

### zh-018 修复 Body 编辑器看不到（已完成）
- 现象：Body 选 JSON/XML/TEXT/SPARQL 时下方没有输入框。原因是 zh-009 的 `BodyPanel` 外层没有把高度传给编辑器（高度只剩 2px）。
- 改法：`HttpRequestPane/index.js` 的 `BodyPanel` 改为 `h-full` 纵向 flex，编辑器那层 `flex-1 min-h-0`。重做 zh-009 时一并照此写。

### zh-019 AI 连接时限放宽到 30 秒（已完成）
- 现象：自建中转走代理时网络抖动，AI 侧栏报 `Connect Timeout Error (timeout: 10000ms)`，重试 3 次后失败。
- 改法：`bruno-electron/src/ipc/ai/providers.js` 给 OpenAI 兼容端点传自定义 `fetch`（undici `Agent`，`connect.timeout` 30000），“测试连接”同样改用它并放宽到 30 秒；`bruno-electron/package.json` 显式加 `undici` 依赖（原来只是间接依赖，确保打包带上）。

### 合并的未合并 PR（官方仓库仍开着，官方合并后可丢掉对应提交）
基于 v4.4.0 用 `git apply --3way` 套 PR 的 diff，冲突手工处理，每个 PR 一个提交：
- #6279 提示变量记住上次填写值：`Modal/index.js` 页脚冲突，把“记住”开关放进现有 `footerLeft` 区。
- #7508 加载 `.bru` 时把 `params:query` 同步进 URL：`bruno-common/src/utils/index.ts`、`url/index.spec.ts`、`slices/collections/index.js` 的导入冲突并存；改了 `bruno-common`，合完要 `npm run build:bruno-common`。
- #7945 标签右键“复制为标签”：`RequestTab/index.js` 导入与依赖数组冲突；PR 用到的 `generateUniqueName` 在 4.4.0 不存在，改为在 `cloneItemAsTransient` 里本地生成“xxx copy N”，并补导入 `flattenItems`。
- #8346 运行文件夹时勾选与排序：无冲突。
- 未合并：#5004（每个环境一份 .env）、#8727（跨集合标签），原因是冲突大且暂时用不上。

## 升级到新版本的流程

1. 在官方仓库选定新版本标签，克隆（浅克隆即可）。
2. 对照上面每条记录重做：先试 `git apply --3way` 套补丁，套不上的按“重做方法”手工做。
3. 构建：见 [README.md](README.md) 的构建步骤。
4. 运行 `node scripts/zh-extract-strings.js "$PWD" untranslated.json`，翻译新增的英文并加进 `i18n-zh/dict-all.js`。
5. 按检查清单逐页检查。
6. 在本文件更新“基于官方版本”，并记下这次升级遇到的问题。
7. 运行 `scripts/export-patch.sh` 重新生成补丁并提交。

## 升级后检查清单

- 首次启动引导、侧边栏、标签页、状态栏
- 偏好设置各分类页，快捷键页
- 集合设置各标签，集合概览
- 请求面板各标签；发送一次示例请求，看响应、响应头、时间线
- 顶部菜单栏
- 用户命名的内容（集合、请求、文件夹、环境、工作区）保持原样
- 版本号正确

## 打包与构建的已知问题

- 不用 `npm run setup`，它每次先删光 `node_modules`。
- `build:bruno-converters` 产物生成后进程可能不退出，看到 `created dist/esm` 即可手动结束。
- 需要 Node 24.22.3；用 Homebrew 装 `node@24` 时可能连带升级库，影响其他版本的 Node。
