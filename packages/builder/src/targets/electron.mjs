import { createRequire } from 'node:module';
import fs from 'node:fs/promises';
import { join } from 'node:path';
import { npm, run } from '../tools/process.mjs';
import { manifest } from '../tools/hash.mjs';
import { fail } from '../config/paths.mjs';
import { renameOutput } from '../pipeline/publish.mjs';
import { web } from './web.mjs';

async function setJson(file, update) {
  const value = JSON.parse(await fs.readFile(file, 'utf8'));
  await fs.writeFile(file, JSON.stringify(update(value), null, 2) + '\n');
}

// 测试包只设置产品资源，避免旧版 winCodeSign 在 Windows 解压 macOS 符号链接。
async function setProductVersion(host, executable, product) {
  const local = createRequire(join(host, 'package.json'));
  const { NtExecutable, NtExecutableResource, Resource } = local('resedit');
  const binary = NtExecutable.from(await fs.readFile(executable), { ignoreCert: true });
  const resources = NtExecutableResource.from(binary);
  const [version] = Resource.VersionInfo.fromEntries(resources.entries);
  const numbers = product.version.split('.').map(Number);
  version.setFileVersion(...numbers, 0);
  version.setProductVersion(...numbers, 0);
  for (const language of version.getAllLanguagesForStringValues()) {
    version.setStringValues(language, {
      ProductName: product.name,
      FileDescription: product.name,
      OriginalFilename: product.name + '.exe',
    });
  }
  version.outputToResourceEntries(resources.entries);
  resources.outputResource(binary);
  await fs.writeFile(executable, Buffer.from(binary.generate()));
}

export async function electron(ctx, dest, host) {
  const { c, base, signal } = ctx;
  if (process.platform !== 'win32' || process.arch !== 'x64')
    fail('WINDOWS_REQUIRED', 'Electron 首版只支持 Windows x64', 1);
  if (!base?.root) fail('WEB_BASE_MISSING', '缺少共享 Web 基础包', 1);
  const main = await fs.readFile(join(host, 'main.cjs'), 'utf8');
  await fs.writeFile(join(host, 'main.cjs'), main.replaceAll('__OPENVN_APP_ID__', c.product.id));
  await setJson(join(host, 'package.json'), (pkg) => ({ ...pkg, version: c.product.version }));
  const installer = c.product.id + '-' + c.product.version + '-Setup.exe';
  const config = join(host, 'electron-builder.yml');
  const builder = (await fs.readFile(config, 'utf8'))
    .replace(/^appId:.*$/m, () => 'appId: ' + c.product.id)
    .replace(/^productName:.*$/m, () => 'productName: ' + JSON.stringify(c.product.name))
    .replace(/^nsis:$/m, 'nsis:\n  artifactName: ' + installer);
  await fs.writeFile(config, builder);
  ctx.stage = 'electron-install';
  const environment = {};
  const packagingEnvironment = { CSC_IDENTITY_AUTO_DISCOVERY: 'false' };
  if (c.electron.chinaMirrors) {
    environment.ELECTRON_MIRROR =
      process.env.ELECTRON_MIRROR || 'https://npmmirror.com/mirrors/electron/';
    packagingEnvironment.ELECTRON_BUILDER_BINARIES_MIRROR =
      process.env.ELECTRON_BUILDER_BINARIES_MIRROR ||
      'https://npmmirror.com/mirrors/electron-builder-binaries/';
  }
  await run(
    host,
    process.execPath,
    [npm, 'ci', '--prefer-offline', '--no-audit', '--no-fund'],
    signal,
    environment
  );
  const runHost = (...args) =>
    run(
      host,
      process.execPath,
      ['node_modules/electron-builder/cli.js', ...args],
      signal,
      packagingEnvironment
    );
  ctx.stage = 'electron-directory';
  await runHost('--win', '--x64', '--dir');
  const unpacked = join(host, 'dist', 'win-unpacked');
  const executable = join(unpacked, c.product.name + '.exe');
  await setProductVersion(host, executable, c.product);
  const resources = join(unpacked, 'resources/www');
  // 直接装配到目录版，web() 会先校验副本，再写入宿主标志。
  await web(ctx, resources, 'electron');
  const expected = await manifest(resources, signal);

  ctx.stage = 'electron-smoke';
  await run(
    host,
    executable,
    ['--openvn-smoke', '--user-data-dir=' + join(host, 'profile')],
    signal,
    {},
    60000
  );
  ctx.stage = 'electron-installer';
  await runHost('--win', 'nsis', '--x64', '--prepackaged', 'dist/win-unpacked');
  ctx.stage = 'electron-delivery';
  const out = join(dest, 'win32-x64');
  await fs.mkdir(out, { recursive: true });
  await renameOutput(unpacked, join(out, 'app'));
  if ((await manifest(join(out, 'app/resources/www'), signal)).digest !== expected.digest) {
    fail('ELECTRON_OUTPUT', '打包期间目录版 Web 文件发生变化', 1);
  }
  const setup = c.product.name + '-' + c.product.version + '-Setup.exe';
  await renameOutput(join(host, 'dist', installer), join(out, setup));
  return {
    platform: 'win32',
    arch: 'x64',
    signing: 'unsigned-test',
    webDigest: base.digest,
    packagedWebDigest: expected.digest,
    artifacts: ['electron/win32-x64/app/', 'electron/win32-x64/' + setup],
  };
}
