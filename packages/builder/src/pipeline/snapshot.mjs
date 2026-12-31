import { extract } from '../tools/extract.mjs';
import { read } from '../tools/hash.mjs';
import { resources } from '../config/doctor.mjs';
import fs from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { walk, hash, manifest } from '../tools/hash.mjs';
import { fail, safeChild } from '../config/paths.mjs';

export const gamePath = 'packages/openvn/public/game';

// Keep the exported workspace and the bundled Builder workspace in sync.
export const workspaceRootFiles = [
  'package.json',
  'package-lock.json',
  'LICENSE',
  'tests/react/playwright.config.mts',
  'tests/react/tsconfig.json',
  'tests/react/index.html',
  'tests/react/main.tsx',
  'tests/react/game.ts',
  'tests/react/session.ts',
  'tests/react/legacy.tsx',
  'tests/react/legacy.spec.ts',
  'tests/react/interaction.spec.ts',
  'tests/react/session.spec.ts',
  'tests/e2e/playwright.config.mts',
  'tests/e2e/setup.mjs',
  'tests/e2e/delivery.spec.ts',
  'tests/e2e/loading.spec.ts',
  'tests/e2e/story.spec.ts',
  'tests/support/assetServer.ts',
  'tests/support/launchPlayer.ts',
];

const excludedDirectories = new Set([
  'build',
  'dist',
  'test-results',
  'playwright-report',
  'public/game',
  'public/game.old',
  'templates/android/www',
  'templates/electron/www',
  'templates/electron/dist',
  'templates/android/android/capacitor-cordova-android-plugins/build',
  'templates/android/android/build',
  'templates/android/android/app/build',
  'templates/android/android/app/src/main/assets/public',
]);

export function skipWorkspaceFile(path) {
  if (excludedDirectories.has(path)) return true;
  const name = path.split('/').at(-1);
  if (['node_modules', '.git', '.gradle', '.idea', '.openvn', '.vite', 'coverage'].includes(name)) {
    return true;
  }
  return /^(local\.properties|\.npmrc|\.env.*|.*\.(keystore|jks|p12|pem|log))$/i.test(name);
}

async function inputs(config) {
  const map = new Map();
  function add(key, path) {
    const id = key.normalize().toLowerCase();
    if (map.has(id)) fail('CASE_COLLISION', key, 1);
    map.set(id, [key, path]);
  }
  for (const key of workspaceRootFiles) {
    add(key, join(config.root, key));
  }
  for (const [root, prefix] of [
    [config.engineDir, 'packages/openvn'],
    [join(config.root, 'packages/engine'), 'packages/engine'],
    [join(config.root, 'packages/react'), 'packages/react'],
    [join(config.root, 'packages/parser'), 'packages/parser'],
    [join(config.root, 'packages/builder'), 'packages/builder'],
    [config.gameDir, gamePath],
  ]) {
    for (const key of await walk(
      root,
      prefix === gamePath ? (k) => /(^|\/)(node_modules|\.git)$/.test(k) : skipWorkspaceFile
    )) {
      if (
        prefix === gamePath &&
        /(^|\/)(\.env.*|\.npmrc|local.properties|.*\.(keystore|jks|pem|p12))$/i.test(key)
      )
        fail('PRIVATE_FILE', key, 1);
      add(prefix + '/' + key, join(root, key));
    }
  }
  return [...map.values()];
}

export async function snapshot({ c: config, source, signal, work, verify }) {
  if (config.standalone) {
    const root = safeChild(work, 'workspace');
    await extract(join(resources, 'workspace.zip'), root);
    const expected = await read(join(resources, 'workspace.json'));
    if ((await manifest(root, signal)).digest !== expected.digest) fail('WORKSPACE_CHANGED');
    config = { ...config, root, engineDir: config.engineDir ?? join(root, 'packages/openvn') };
  }
  for (let attempt = 0; attempt < 2; attempt++) {
    const entries = await inputs(config);
    // 同一源文件可以既属于工作区测试夹具，又是 --game-dir 指定的作品。
    const versions = [];
    for (const [key, path] of entries) {
      signal?.throwIfAborted();
      const dest = join(source, key);
      const stat = await fs.lstat(path);
      if (!stat.isFile()) fail('INPUT_LINK', key, 1);
      await fs.mkdir(dirname(dest), { recursive: true });
      await fs.copyFile(path, dest);
      if ((await hash(path)) !== (await hash(dest))) {
        break;
      }
      versions.push([path, stat]);
    }

    // 复制后再检查最先读过的文件，避免较晚的编辑混入同一快照。
    if (
      versions.length === entries.length &&
      (await unchanged(config, entries, versions, signal))
    ) {
      return manifest(source, signal);
    }

    // 输入发生变化时只丢弃本次任务的副本，并重新采集一次。
    await verify();
    if (safeChild(work, 'input') !== source) fail('UNSAFE_PATH');
    await fs.rm(source, { recursive: true });
  }
  fail('INPUT_CHANGED', '作品正在修改，请重试', 1);
}

async function unchanged(config, entries, versions, signal) {
  if (JSON.stringify(entries) !== JSON.stringify(await inputs(config))) {
    return false;
  }

  for (const [path, before] of versions) {
    signal?.throwIfAborted();
    const current = await fs.lstat(path);
    if (
      !current.isFile() ||
      current.size !== before.size ||
      current.mtimeMs !== before.mtimeMs ||
      current.ctimeMs !== before.ctimeMs ||
      current.ino !== before.ino
    ) {
      return false;
    }
  }
  return true;
}
