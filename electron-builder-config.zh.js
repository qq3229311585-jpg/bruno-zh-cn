// 本机自用的中文版打包配置：与官方版并存，ad-hoc 签名，只生成 arm64 的 .app。
const base = require('./electron-builder-config');

const { requirements, protocols, ...mac } = base.mac;

module.exports = {
  ...base,
  appId: 'com.usebruno.app.zh',
  productName: 'Bruno ZH',
  // 包名决定数据目录，改名后不与官方版共用设置。
  extraMetadata: { ...base.extraMetadata, name: 'bruno-zh', version: '4.4.0', productName: 'Bruno ZH' },
  directories: { ...base.directories, output: 'out' },
  afterSign: null,
  mac: {
    ...mac,
    target: [{ target: 'dir', arch: ['arm64'] }],
    identity: '-',
    hardenedRuntime: false
  }
};
