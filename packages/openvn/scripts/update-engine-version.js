const fs = require('node:fs');
const { join } = require('node:path');
const { version, templateVersion } = require('../package.json');

module.exports = function update(publicDir) {
  if (!version || !templateVersion) {
    throw Error('Missing engine version');
  }
  const file = join(publicDir, 'openvn-engine.json');
  const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
  manifest.version = version;
  manifest.openvnVersion = templateVersion;
  fs.writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n');
  const path = join(publicDir, 'game/template/template.json');
  const declared = JSON.parse(fs.readFileSync(path, 'utf8'))['openvn-version'];
  if (declared !== templateVersion) {
    console.warn(
      '模板兼容版本与引擎不同，保留作品声明',
      declared,
      templateVersion,
    );
  }
};
