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
