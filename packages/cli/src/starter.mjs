import { cp, lstat, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';

const packages = resolve(import.meta.dirname, '../..');
const read = async path => JSON.parse(await readFile(path, 'utf8'));
const json = (path, data) => writeFile(path, JSON.stringify(data, null, 2) + '\n');

async function copy(from, to) {
  await mkdir(dirname(to), { recursive: true });
  await cp(from, to, {
    recursive: true,
    filter: async path => {
      if ((await lstat(path)).isSymbolicLink()) throw Error('模板包含链接：' + path);
      return !/(^|[\\/])(node_modules|\.git|\.env.*|\.npmrc|.*\.map)$/.test(path);
    },
  });
}

// The private runtime packages must resolve locally even on a machine without this repository.
async function runtime(id, root) {
  const dir = join(packages, id);
  const dest = join(root, 'vendor', id);
  const pkg = await read(join(dir, 'package.json'));
  const files = id === 'ui' ? 'src' : 'dist';
  await copy(join(dir, files), join(dest, files));
  if (id === 'engine') {
    delete pkg.exports['.'].browser;
    delete pkg.exports['./browser'].browser;
    pkg.exports['./commands'] = './dist/runtime/definitions.js';
  }
  delete pkg.scripts;
  delete pkg.devDependencies;
  delete pkg.publishConfig;
  delete pkg.files;
  await json(join(dest, 'package.json'), { ...pkg, private: true });
}

export async function makeStarter(root, stage) {
  const template = join(packages, 'openvn');
  const pkg = await read(join(template, 'package.json'));
  for (const key of [
    'src', 'index.html', 'vite.config.ts', 'tsconfig.json', 'tsconfig.node.json', 'LICENSE',
    'public/game', 'public/icons', 'public/manifest.json', 'public/openvn-engine.json',
    'public/openvn-host.js', 'public/openvn-serviceworker.js',
    'scripts/build-default-template-screens.mjs', 'scripts/single-html.mjs',
    'scripts/update-engine-version.js',
  ]) {
    await copy(join(template, key), join(root, key));
  }
  for (const id of ['builder', 'parser']) {
    await copy(join(stage, id), join(root, 'vendor', id));
  }
  // Relocate only the workspace paths in the copy. Fail packaging if the template changes.
  let prepare = await readFile(join(template, 'scripts/prepare-public.mjs'), 'utf8');
  for (const [from, to] of [
    ['../../builder/src/targets/content.mjs', '../vendor/builder/src/targets/content.mjs'],
    ['../../openvn.build.json', 'openvn.build.json'],
    ['../../.openvn/cache/dev', '.openvn/cache/dev'],
    ['../react/src', 'vendor/react/src'],
    ['async function main(mode,', 'export async function main(mode,'],
    ['server.watcher.add([original, react])', 'server.watcher.add(original)'],
  ]) {
    if (!prepare.includes(from)) throw Error('模板脚本路径已改变：' + from);
    prepare = prepare.replace(from, to);
  }
  await writeFile(join(root, 'scripts/prepare-public.mjs'), prepare + "\nexport { preview } from 'vite';\n");
  for (const id of ['engine', 'react', 'ui']) await runtime(id, root);
  await copy(join(import.meta.dirname, 'run.mjs'), join(root, 'scripts/openvn.mjs'));
  const tools = ['@types/node', '@types/react', '@types/react-dom', '@vitejs/plugin-react', 'typescript', 'vite', 'sass'];
  await json(join(root, 'package.json'), {
    name: 'openvn-game',
    private: true,
    openvnProject: true,
    version: pkg.version,
    templateVersion: pkg.templateVersion,
    engines: pkg.engines,
    workspaces: ['vendor/*'],
    scripts: Object.fromEntries(['dev', 'typecheck', 'build', 'preview'].map(key => [key, 'node scripts/openvn.mjs ' + key])),
    dependencies: pkg.dependencies,
    devDependencies: Object.fromEntries(tools.map(key => [key, pkg.devDependencies[key]])),
  });
}
