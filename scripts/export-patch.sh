#!/bin/bash
# 从本地源码分支重新生成补丁，并同步翻译模块副本。
# 用法：scripts/export-patch.sh <源码目录> <官方标签> <分支>
#   例：scripts/export-patch.sh ~/Documents/项目/bruno-zh v4.4.0 zh-4.4.0
set -e
SRC="${1:?源码目录}"; BASE="${2:?官方标签}"; BRANCH="${3:?分支}"
HERE="$(cd "$(dirname "$0")/.." && pwd)"

git -C "$SRC" diff "$BASE..$BRANCH" > "$HERE/bruno-${BASE#v}-zh.patch"
rm -rf "$HERE/i18n-zh" && mkdir -p "$HERE/i18n-zh"
git -C "$SRC" archive "$BRANCH" packages/bruno-app/src/i18n-zh | tar -x -C "$HERE/i18n-zh" --strip-components=4
cp "$SRC/scripts/build-zh-mac.sh" "$SRC/scripts/zh-extract-strings.js" "$HERE/scripts/"
cp "$SRC/packages/bruno-electron/electron-builder-config.zh.js" "$HERE/"
git -C "$HERE" status --short
