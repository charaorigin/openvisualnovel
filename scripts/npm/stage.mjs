import fs from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { walk, read, hash, json, manifest } from '../../packages/builder/src/tools/hash.mjs';
import { archive } from '../../packages/builder/src/tools/archive.mjs';
import {
  skipWorkspaceFile,
  workspaceRootFiles,
} from '../../packages/builder/src/pipeline/snapshot.mjs';
import { validate } from '../../packages/builder/src/targets/validate-web.mjs';
import { safeChild } from '../../packages/builder/src/config/paths.mjs';
import { checkWrapper } from '../../packages/builder/src/config/doctor.mjs';
import { defaultScreens } from '../../packages/builder/src/analysis/react-screens.mjs';
import update from '../../packages/openvn/scripts/update-engine-version.js';
import { makeStarter } from '../../packages/cli/src/starter.mjs';

const root = await fs.realpath(process.cwd());
const cliOnly = process.argv.includes('--cli');
const stage = safeChild(root, cliOnly ? 'artifacts/npm/cli-stage' : 'artifacts/npm/stage');
const { version } = await read('package.json');
const lock = await read('package-lock.json');
assert.equal(lock.version, version);
const repo =
  process.env.OPENVN_REPOSITORY ||
  (process.env.GITHUB_REPOSITORY && 'https://github.com/' + process.env.GITHUB_REPOSITORY);
if (repo) {
  assert.match(repo, /^https:\/\/[\w.-]+\/[\w.-]+\/[\w.-]+$/);
} else {
  console.warn('Local preview only. Set OPENVN_REPOSITORY before publication.');
}
await fs.rm(stage, { recursive: true, force: true });
await fs.mkdir(stage, { recursive: true });
const temp = await fs.mkdtemp(join(stage, '.tmp-'));
const copy = async (src, dest) => {
  await fs.mkdir(dirname(dest), { recursive: true });
  await fs.cp(src, dest, { recursive: true });
};

async function prepare(id, dir) {
  const dest = join(stage, id);
  const pkg = await read(dir + '/package.json');
  assert.equal(pkg.version, version);
  const main = id === 'openvn';
  const entry = lock.packages[main ? '' : dir];
  assert.equal(entry.version, version);
  assert.equal(entry.name, pkg.name);
  if (main) {
    delete pkg.workspaces;
    delete pkg.overrides;
    delete pkg.packageManager;
  } else {
    assert.equal(lock.packages['node_modules/' + pkg.name].resolved, dir);
  }
  if (id === 'builder') {
    assert.equal(pkg.dependencies['@charaorigin/openvn-parser'], version);
  }
  delete pkg.scripts;
  delete pkg.devDependencies;
  if (id === 'template') {
    // The template ships a bundled runtime without workspace dependencies.
    delete pkg.dependencies;
  }
  for (const file of pkg.files) {
    if (main && file.startsWith('packages/cli/')) {
      // Ship the same CLI and starter in the main tarball without a second registry lookup.
      await copy(join(stage, file.slice('packages/'.length)), join(dest, file));
      continue;
    }
    if (!['resources', 'runtime', 'starter'].includes(file)) {
      await copy(join(dir, file), join(dest, file));
    }
  }
  if (repo) {
    pkg.repository = { type: 'git', url: 'git+' + repo + '.git', directory: dir };
    pkg.bugs = { url: repo + '/issues' };
    pkg.homepage = repo + '/tree/' + (process.env.GITHUB_SHA || 'v' + version) + '/' + dir;
    await fs.appendFile(
      join(dest, 'README.md'),
      '\n[MPL-2.0 · OpenVN ' + version + '](' + pkg.homepage + ')\n',
    );
  } else {
    pkg.private = true;
  }
  await json(join(dest, 'package.json'), pkg);
  return pkg;
}

async function runtime() {
  const { generateScreens } = await import(
    '../../packages/openvn/scripts/build-default-template-screens.mjs'
  );
  const { mergeScreens, prepareOptionalAssets } = await import(
    '../../packages/openvn/scripts/prepare-public.mjs'
  );
  const template = await prepare('template', 'packages/openvn');
  const publicDir = join(temp, 'public');
  for (const file of [
    'icons',
    'manifest.json',
    'openvn-engine.json',
    'openvn-host.js',
    'openvn-serviceworker.js',
  ]) {
    await copy(join('packages/openvn/public', file), join(publicDir, file));
  }
  await json(join(publicDir, 'game/template/template.json'), {
    name: 'OpenVN',
    'openvn-version': template.templateVersion,
    uiMode: 'custom',
    screens: defaultScreens,
  });
  await generateScreens(join(temp, 'generated'));
  mergeScreens(join(temp, 'generated'), publicDir);
  prepareOptionalAssets(publicDir);
  update(publicDir);
  execFileSync(process.execPath, ['scripts/prepare-public.mjs', 'bundle', temp], {
    cwd: 'packages/openvn',
    stdio: 'inherit',
  });
  const out = join(temp, 'web-base');
  await validate(out, template, undefined, await manifest(publicDir), root, true);
  await fs.rename(out, join(stage, 'template/runtime'));
}

async function workspace() {
  await prepare('builder', 'packages/builder');
  const dir = join(temp, 'workspace');
  for (const name of workspaceRootFiles) {
    await copy(name, join(dir, name));
  }
  for (const [name, allowed] of Object.entries({
    openvn: [
      'src',
      'test',
      'scripts',
      'npm',
      'public',
      'vite.config.ts',
      'index.html',
      'tsconfig.json',
      'tsconfig.node.json',
      'eslint.config.js',
      '.prettierrc.js',
    ],
    parser: ['src', 'test', 'tsconfig.json', 'rollup.config.js', '.babelrc', '.prettierrc'],
    engine: ['src', 'test', 'tsconfig.json'],
    react: [
      'src',
      'scripts',
      'test',
      'tsconfig.json',
      'tsconfig.test.json',
      'playwright.config.ts',
    ],
    builder: ['src', 'schemas', 'bin', 'templates', 'test'],
  })) {
    const base = 'packages/' + name;
    allowed.push('package.json', 'README.md', 'LICENSE', '.gitignore');
    for (const file of await walk(
      base,
      (key) => skipWorkspaceFile(key) || !allowed.includes(key.split('/')[0]),
    )) {
      if (
        file.startsWith('public/') &&
        !/^public\/(icons\/|manifest\.json$|openvn-(engine\.json|host\.js|serviceworker\.js)$)/.test(
          file,
        )
      ) {
        continue;
      }
      if (
        /(^|\/)(build|dist|\.cache|\.git|node_modules|.*\.(map|key|pfx|zip|tgz|log))($|\/)/i.test(
          file,
        )
      ) {
        throw Error(file);
      }
      await copy(join(base, file), join(dir, base, file));
    }
  }
  const hosts = join(dir, 'packages/builder/templates');
  assert(checkWrapper(join(hosts, 'android')));
  for (const host of ['electron', 'android']) {
    await fs.access(join(hosts, host, 'package-lock.json'));
  }
  await archive(dir);
  const resources = join(stage, 'builder/resources');
  const { commands } = await import('@charaorigin/openvn-engine');
  await json(join(resources, 'commands.json'), commands);
  await json(join(resources, 'workspace.json'), {
    version,
    ...(await manifest(dir)),
    sha256: await hash(dir + '.zip'),
    parserDigest: await hash(join(stage, 'parser/build/cjs/index.cjs')),
  });
  await fs.rename(dir + '.zip', join(resources, 'workspace.zip'));
}
try {
  execFileSync(process.execPath, [process.env.npm_execpath, 'run', 'parser:build'], {
    stdio: 'inherit',
    env: { ...process.env, MODE: 'prod' },
  });
  execFileSync(
    process.execPath,
    [process.env.npm_execpath, 'run', 'prepare:runtime', '--workspace', './packages/openvn'],
    { stdio: 'inherit' },
  );
  await prepare('parser', 'packages/parser');
  await workspace();
  if (cliOnly) {
    const starter = safeChild(root, 'packages/cli/starter');
    await fs.rm(starter, { recursive: true, force: true });
    await makeStarter(starter, stage);
  } else {
    await prepare('cli', 'packages/cli');
    await makeStarter(join(stage, 'cli/starter'), stage);
    await prepare('openvn', '.');
    await runtime();
  }
} finally {
  await fs.rm(temp, {
    recursive: true,
    force: true,
    maxRetries: 8,
    retryDelay: 250,
  });
}
