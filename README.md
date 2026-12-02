# Bruno 简体中文版（非官方）

为开源 API 客户端 [Bruno](https://www.usebruno.com/) v4.4.0 做的简体中文界面补丁，从源码构建成独立的 **Bruno ZH.app**（macOS，Apple Silicon）。

> 非官方项目，与 Bruno 官方无关。只翻译界面文字，不改功能，也不涉及授权相关代码。Bruno 本身以 MIT 协议发布，见 [LICENSE-bruno.md](LICENSE-bruno.md)。

## 做法

不修改官方安装包，而是在官方源码上打补丁后自己构建：

- 界面文字大多写死在代码里，没有现成的翻译文件。补丁在渲染进程最先加载一个翻译模块（`i18n-zh/`），监听界面文字的出现，按词典**整串精确匹配**后替换。
- 以下区域整块跳过，不翻译：代码编辑器、文本框、文档正文、表格内容（快捷键页除外），以及集合、请求、文件夹、环境、工作区等**用户起的名字**。
- 顶部菜单栏在主进程里构建，补丁直接改了 `menu-template.js`。
- 打包成单独的应用：包名 `Bruno ZH`、`appId` 为 `com.usebruno.app.zh`，设置数据与官方版分开保存；本机 ad-hoc 签名；不接管 `bruno://` 链接。

## 内容

| 路径 | 说明 |
|---|---|
| `bruno-4.4.0-zh.patch` | 完整补丁（以它为准），可直接套在官方 `v4.4.0` 上 |
| `CHANGES.md` | 改动清单：每处改动的目的、碰了官方哪些文件、怎么在新版上重做 |
| `i18n-zh/` | 补丁里翻译模块的副本，方便直接浏览词条 |
| `i18n-zh/dict.js` | 手工整理的词条，同名时优先于 `dict-all.js` |
| `i18n-zh/dict-all.js` | 从源码批量提取并翻译的约 1500 条 |
| `scripts/build-zh-mac.sh` | 构建并打包的脚本 |
| `scripts/zh-extract-strings.js` | 列出尚未翻译的界面英文（升级版本时用） |
| `scripts/export-patch.sh` | 从本地源码分支重新生成补丁 |

## 构建

环境：macOS（Apple Silicon）、Node **24.22.3**（官方 `.nvmrc` 要求的版本）。

```bash
git clone --depth 1 --branch v4.4.0 https://github.com/usebruno/bruno.git
cd bruno
git apply /path/to/bruno-4.4.0-zh.patch
```

安装依赖并构建各共享包。**不建议用 `npm run setup`**：它每次先删光所有 `node_modules`，网络一断就得重来。可以分步执行：

```bash
npm i --legacy-peer-deps
npm i --legacy-peer-deps --no-save --force @lydell/node-pty-darwin-arm64@1.1.0
for s in graphql-docs bruno-query bruno-common bruno-converters bruno-requests schema-types bruno-filestore bruno-io bruno-sqlite; do
  npm run build:$s
done
npm run sandbox:bundle-libraries --workspace=packages/bruno-js
```

已知问题：`build:bruno-converters` 在产物生成后进程可能不退出，看到 `created dist/esm` 之后可以手动结束，产物已完整。

最后打包：

```bash
./scripts/build-zh-mac.sh
```

产物在 `packages/bruno-electron/out/mac-arm64/Bruno ZH.app`，可拖进“应用程序”。

## 已知限制

- 只在 macOS（Apple Silicon）上构建和测试过；打包配置只生成 arm64 的 `.app`。
- 汉化范围：主界面、偏好设置、集合设置、请求与响应面板、环境、快捷键、菜单栏等。**弹出提示（toast）、系统对话框、“关于”窗口、“What's New”内容仍为英文。**
- 带变量的句子只能分段翻译，个别语序可能不自然。
- Mock 服务器、OpenAPI 同步、gRPC、运行器等页面的词条已加入，但没有逐页检查过。
- 不接管 `bruno://` 链接，依赖这类链接跳回应用的流程在这个版本里可能不能用。
- 官方公开源码的主进程里没有自动更新逻辑，所以这个构建不会自己更新；Bruno 升级后需要对新版本源码重新适配并构建。

## 修改翻译

编辑 `i18n-zh/dict.js`（优先）或 `dict-all.js`，再运行 `scripts/build-zh-mac.sh`。升级到新版本后，可用 `scripts/zh-extract-strings.js` 找出新增的英文：

```bash
node scripts/zh-extract-strings.js "$PWD" untranslated.json
```
