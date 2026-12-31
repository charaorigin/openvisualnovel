import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
export const resources = join(import.meta.dirname, '../../resources');
import { readFileSync, statSync, existsSync, accessSync, constants } from 'node:fs';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { npm } from '../tools/process.mjs';

import { digest } from '../tools/hash.mjs';

export const javaCommand = process.env.JAVA_HOME
  ? join(process.env.JAVA_HOME, 'bin/java')
  : 'java';

export function checkWrapper(host) {
  try {
    const jar = readFileSync(join(host, 'android/gradle/wrapper/gradle-wrapper.jar'));
    return digest(jar) === '2db75c40782f5e8ba1fc278a5574bab070adccb2d21ca5a6e5ed840888448046';
  } catch {
    return false;
  }
}

export const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;

export const keys = [
  'KEYSTORE',
  'ALIAS',
  'STORE_PASSWORD',
  'KEY_PASSWORD',
  'CERT_SHA256',
  'PREVIOUS_CODE',
];

function validSigningInput(key, value, versionCode) {
  if (!value) {
    return false;
  }
  switch (key) {
    case 'KEYSTORE':
      try {
        return !/debug\.keystore$/i.test(value) && statSync(value).isFile();
      } catch {
        return false;
      }
    case 'ALIAS':
      return !/androiddebugkey/i.test(value);
    case 'PREVIOUS_CODE':
      return /^\d+$/.test(value) && Number(value) < versionCode;
    case 'CERT_SHA256':
      return /^[a-f0-9]{64}$/i.test(value);
    default:
      return true;
  }
}

export function checks(c, targets) {
  const list = [];
  function check(id, ok, actual, fix, target = 'shared', warn = false) {
    list.push({
      id,
      target,
      status: ok ? 'ok' : warn ? 'warn' : 'error',
      actual,
      fix: ok ? '' : fix,
    });
  }
  const [major, minor] = process.versions.node.split('.').map(Number);
  check(
    'NODE',
    major >= 24 || (major === 22 && minor >= 13) || (major === 20 && minor >= 19),
    process.version,
    '使用 Node 24',
    'shared',
    true,
  );
  const version =
    npm &&
    spawnSync(process.execPath, [npm, '-v'], {
      encoding: 'utf8',
      windowsHide: true,
    }).stdout?.trim();
  check('NPM', !!version, version, '安装 npm 10');
  let files;
  if (c.standalone) {
    try {
      const { version } = require('../../package.json');
      const meta = JSON.parse(readFileSync(join(resources, 'workspace.json'), 'utf8'));
      files = new Map(meta.files.map((f) => [f.path, f.sha256]));
      check(
        'WORKSPACE',
        meta.version === version &&
          digest(readFileSync(join(resources, 'workspace.zip'))) === meta.sha256,
        meta.version,
        '重新安装 Builder',
      );
      check(
        'PARSER_MISSING',
        require('@charaorigin/openvn-parser/package.json').version === version &&
          digest(readFileSync(require.resolve('@charaorigin/openvn-parser'))) ===
            meta.parserDigest,
        version,
        '安装同版 Parser',
      );
    } catch (error) {
      check('WORKSPACE', false, error.message, '重新安装 Builder 及依赖');
    }
  } else {
    for (const p of [
      'package.json',
      'package-lock.json',
      'packages/parser/package.json',
      'packages/builder/package.json',
    ]) {
      check('WORKSPACE', existsSync(join(c.root, p)), p, '恢复工作区文件');
    }
    check(
      'PARSER_MISSING',
      existsSync(join(c.root, 'packages/parser/build/cjs/index.cjs')),
      '@charaorigin/openvn-parser',
      'npm run parser:build',
    );
  }
  for (const path of [
    c.gameDir,
    c.engineDir && join(c.engineDir, 'package.json'),
    c.outputDir,
  ].filter(Boolean)) {
    let p = path;
    if (p === c.outputDir) {
      while (!existsSync(p) && p !== dirname(p)) {
        p = dirname(p);
      }
    }
    let ok = true;
    try {
      accessSync(p, path === c.outputDir ? constants.W_OK : constants.R_OK);
    } catch {
      ok = false;
    }
    check('ACCESS', ok, path, '检查输入和输出权限');
  }
  for (const t of targets) {
    if (['project', 'analysis'].includes(t)) {
      continue;
    }
    if (!c.standalone) {
      for (const tool of ['typescript', 'vite']) {
        check(
          'TOOL_MISSING',
          [c.root, c.engineDir].some((r) =>
            existsSync(join(r, 'node_modules', tool, 'package.json')),
          ),
          tool,
          'npm ci',
          t,
        );
      }
    }
    if (t === 'web') {
      continue;
    }
    if (t === 'single-html') {
      const value = c.singleHtml.manifestUrl;
      const url = URL.canParse(value) ? new URL(value) : null;
      const local = url && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
      const valid =
        url &&
        !url.username &&
        !url.password &&
        (url.protocol === 'https:' || (local && url.protocol === 'http:'));
      check(
        'MANIFEST_URL',
        valid,
        'singleHtml.manifestUrl',
        '填写绝对 HTTPS 清单地址，本机开发可用 HTTP',
        t,
      );
      continue;
    }
    if (!existsSync(join(import.meta.dirname, '../targets', t + '.mjs'))) {
      check('TARGET_NOT_IMPLEMENTED', false, t, '补齐该目标的宿主和执行器', t);
    }
    const dir = join(c.root, 'packages/builder/templates', t);
    check(
      'HOST_LOCK',
      c.standalone
        ? files?.has('packages/builder/templates/' + t + '/package-lock.json')
        : existsSync(join(dir, 'package-lock.json')),
      t,
      '恢复宿主模板锁文件',
      t,
    );
    if (t === 'electron') {
      check(
        'WINDOWS_REQUIRED',
        process.platform === 'win32' && process.arch === 'x64',
        process.platform + process.arch,
        '使用 Windows x64',
        t,
      );
    }
    if (t === 'android') {
      const java = spawnSync(javaCommand, ['-version'], {
        encoding: 'utf8',
        windowsHide: true,
      }).stderr?.split('\n')[0];
      check('JDK', Number(java?.match(/"(\d+)/)?.[1]) >= 21, java, '安装 JDK 21', t);
      for (const p of [
        'platforms/android-35/android.jar',
        'build-tools/35.0.0/lib/apksigner.jar',
        'build-tools/35.0.0/aapt' + (process.platform === 'win32' ? '.exe' : ''),
      ]) {
        check(
          'ANDROID_SDK_MISSING',
          sdk && existsSync(join(sdk, p)),
          p,
          '设置 ANDROID_HOME 并安装 API 35 和 Build Tools 35.0.0',
          t,
        );
      }
      check(
        'WRAPPER',
        c.standalone
          ? files?.get(
              'packages/builder/templates/android/android/gradle/wrapper/gradle-wrapper.jar',
            ) === '2db75c40782f5e8ba1fc278a5574bab070adccb2d21ca5a6e5ed840888448046'
          : checkWrapper(dir),
        'Gradle',
        '恢复 Wrapper',
        t,
      );
      if (c.android.variant === 'release') {
        for (const key of keys) {
          const value = process.env['OPENVN_' + key];
          check(
            'SIGNING_INPUT',
            validSigningInput(key, value, c.android.versionCode),
            key,
            '检查 OPENVN_' + key,
            t,
          );
        }
      }
    }
  }
  return list;
}
