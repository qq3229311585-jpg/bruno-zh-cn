#!/bin/bash
# 构建本机自用的 Bruno 中文版（需先装好依赖并构建过各共享包）。
set -e
cd "$(dirname "$0")/.."
export PATH=/opt/homebrew/opt/node@24/bin:$PATH
npm run build:web
W=packages/bruno-electron/web
rm -rf "$W"; mkdir "$W"; cp -R packages/bruno-app/dist/. "$W"/
sed -i '' -e 's@/static/@static/@g' "$W"/*.html
sed -i '' -e 's@/static/font@../../static/font@g' "$W"/static/css/*.css
find "$W" -name '*.map' -delete
cd packages/bruno-electron
npx electron-builder --mac --config electron-builder-config.zh.js
