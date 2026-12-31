import { randomUUID } from 'node:crypto';
import { existsSync, realpathSync } from 'node:fs';
import { cp, lstat, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const cli = resolve(import.meta.dirname, '..');
const template = resolve(cli, '../openvn');
const starter = join(cli, 'starter');

function canonical(path) {
  if (existsSync(path)) return realpathSync(path);
  if (dirname(path) === path) throw Error('无法访问目录 ' + path);
  return join(canonical(dirname(path)), basename(path));
}

export async function init(directory) {
  const root = canonical(resolve(directory));
  for (const source of [cli, template]) {
    const path = relative(canonical(source), root);
    if (!isAbsolute(path) && !/^\.\.([\\/]|$)/.test(path)) {
      throw Error('请在模板和 CLI 目录之外创建作品。');
    }
  }
  if (existsSync(root) && (!(await lstat(root)).isDirectory() || (await readdir(root)).length)) {
    throw Error('目标已存在且不是空目录，未覆盖任何文件：' + root);
  }
  if (!existsSync(join(starter, 'package.json')) && existsSync(join(template, 'scripts/prepare-public.mjs'))) {
    const { npm } = await import('../../builder/src/tools/process.mjs');
    execFileSync(process.execPath, [npm, 'run', 'cli:prepare'], {
      cwd: resolve(cli, '../..'), stdio: 'inherit', windowsHide: true,
    });
  }
  if (!existsSync(join(starter, 'package.json'))) throw Error('缺少内置模板，请重新安装 OpenVN。');
  await mkdir(root, { recursive: true });
  for (const item of await readdir(starter)) {
    await cp(join(starter, item), join(root, item), {
      recursive: true, force: false, errorOnExist: true,
    });
  }
  const file = join(root, 'package.json');
  const pkg = JSON.parse(await readFile(file, 'utf8'));
  const slug = basename(root).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  pkg.name = ('openvn-' + (slug || 'game')).slice(0, 214);
  await writeFile(file, JSON.stringify(pkg, null, 2) + '\n');

  const id = 'org.openvn.game' + randomUUID().replaceAll('-', '');
  const config = join(root, 'public/game/config.txt');
  const text = await readFile(config, 'utf8');
  await writeFile(config, text.replace(/^Game_key:[^;]*;/m, 'Game_key:' + id + ';'));
  await writeFile(join(root, 'openvn.build.json'), JSON.stringify({
    schemaVersion: 1,
    gameDir: 'public/game',
    outputDir: 'artifacts',
    targets: ['web'],
    product: { id, name: text.match(/^Game_name:([^;]+)/m)?.[1] ?? 'OpenVN', version: '1.0.0' },
  }, null, 2) + '\n');
  await writeFile(join(root, '.gitignore'), 'node_modules/\n/dist/\n/.openvn/\n/artifacts/\n*.log\n');
  console.log('已创建 OpenVN 作品：' + root);
  if (root !== process.cwd()) console.log('cd "' + directory + '"');
  console.log('openvn install\nopenvn dev\n\n入口：public/game/scene/start.txt');
}
