import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
import { manifest, read, json } from '../../packages/builder/src/tools/hash.mjs';
import { serve } from '../../packages/builder/test/e2e/site.mjs';
import { chromium } from 'playwright';
import { checkPreview } from './cli.mjs';

const root = await fs.realpath(await fs.mkdtemp(join(tmpdir(), 'OpenVN 验收 ')));
const npm = process.env.npm_execpath;
const run = async (cwd, ...args) => {
  const { stdout } = await promisify(execFile)(process.execPath, args, {
    cwd,
    windowsHide: true,
    maxBuffer: 16e6,
  });
  return stdout;
};
const local = (dir) => createRequire(join(dir, 'package.json'));
const fixture = resolve('packages/builder/test/fixtures/minimal');
const dist = resolve('artifacts/npm/tarballs');
const { version } = await read('package.json');
// Engine and React remain private workspaces.
const stageDirectories = ['parser', 'template', 'builder', 'cli', 'openvn'];
const names = stageDirectories.map((id) =>
  id === 'openvn' ? '@charaorigin/openvn' : '@charaorigin/openvn-' + id
);
const tarballs = names.map((name) =>
  join(dist, name.slice(1).replace('/', '-') + '-' + version + '.tgz')
);
const registry = createServer(async (req, res) => {
  const name = decodeURIComponent(req.url.slice(1));
  const index = names.indexOf(name);
  if (index < 0) {
    const archive = tarballs.find((_, position) => name === position + '.tgz');
    if (!archive) {
      res.writeHead(404).end();
      return;
    }
    res.end(await fs.readFile(archive));
    return;
  }
  const packagePath = join('artifacts/npm/stage', stageDirectories[index], 'package.json');
  const meta = await read(packagePath);
  const integrity =
    'sha512-' +
    createHash('sha512')
      .update(await fs.readFile(tarballs[index]))
      .digest('base64');
  meta.dist = { tarball: url + index + '.tgz', integrity };
  res.setHeader('Content-Type', 'application/json');
  res.end(
    JSON.stringify({ name, versions: { [version]: meta }, 'dist-tags': { latest: version } })
  );
});
await new Promise((ok) => registry.listen(0, '127.0.0.1', ok));
const url = 'http://127.0.0.1:' + registry.address().port + '/';

async function install(id, ...specs) {
  const dir = join(root, id);
  await json(join(dir, 'package.json'), { name: id, private: true });
  await fs.writeFile(join(dir, '.npmrc'), '@charaorigin:registry=' + url + '\n');
  await run(
    dir,
    npm,
    'install',
    '--prefer-offline',
    '--no-audit',
    '--no-fund',
    '--fetch-retries=1',
    ...specs
  );
  await run(dir, npm, 'ls', '--all');
  for (const name of names) {
    const path = join(dir, 'node_modules', name);
    if (await fs.stat(path).catch(() => false)) {
      assert.equal(await fs.realpath(path), path);
    }
  }
  console.log('Installed', id);
  return dir;
}

async function play(dir) {
  const site = await serve(dir, '/');
  let browser;
  try {
    browser = await chromium.launch({
      channel: process.env.OPENVN_BROWSER ?? (existsSync(chromium.executablePath()) ? undefined : 'chrome'),
      args: ['--enable-unsafe-swiftshader'],
    });
    const page = await browser.newPage();
    const missing = [];
    page.on('request', (req) => {
      if (/\/lib\/live2d/i.test(req.url())) missing.push(req.url());
    });
    page.on('response', (res) => {
      if (res.status() >= 400) missing.push(res.url());
    });
    page.on('pageerror', (err) => console.error(err.message));
    await page.goto(site.url);
    const text = (value) => page.getByText(value).filter({ visible: true }).first();
    await text('开始游戏').click();
    await text('天快黑了').waitFor();
    for (let n = 0; n < 7 && !(await text('向左').isVisible()); n++) {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(500);
    }
    await text('向左').click();
    await text('回到了家').waitFor();
    assert.deepEqual(missing, []);
  } finally {
    await browser?.close();
    site.close();
  }
}

async function verifyCli() {
  const author = await install('author', '@charaorigin/openvn');
  const modules = join(author, 'node_modules');
  assert.equal(existsSync(join(modules, '@charaorigin/openvn-cli')), false);
  for (const command of ['openvn', 'openvn-cli']) {
    await fs.access(join(modules, '.bin', command + (process.platform === 'win32' ? '.cmd' : '')));
    assert.equal((await run(author, npm, 'exec', '--offline', '--', command, '--version')).trim(), version);
  }
  await run(author, npm, 'exec', '--offline', '--', 'openvn-cli', 'init', '我的作品');
  const game = join(author, '我的作品');
  assert.equal((await read(join(game, 'public/game/template/template.json')))['openvn-version'], '1.0.0');
  const executable = join(modules, '@charaorigin/openvn/packages/cli/bin/openvn.mjs');
  const openvn = (...args) => run(game, executable, ...args);
  await openvn('install');
  assert.equal(JSON.parse(await openvn('doctor', '--json')).exitCode, 0);
  assert.ok(JSON.parse(await openvn('inspect', '--json')).analysis.count > 0);
  assert.equal(JSON.parse(await openvn('export', '--target', 'web', '--dry-run', '--json')).exitCode, 0);
  await assert.rejects(openvn('preview'), /openvn build/);
  await openvn('build');
  await fs.access(join(game, 'dist/index.html'));
  assert.equal(
    (await read(join(game, 'dist/content/manifest.json'))).gameId,
    (await read(join(game, 'openvn.build.json'))).product.id
  );
  await checkPreview(executable, game);
}

async function verifyPackages() {
  const all = await install('combined', ...tarballs);
  const code =
    'new P.default(undefined, x=>x, P.ADD_NEXT_ARG_LIST, P.SCRIPT_CONFIG).parse("A:Hello;", "a", "a");';
  const types = [
    'const parser = new P.default(undefined, x=>x, P.ADD_NEXT_ARG_LIST, P.SCRIPT_CONFIG);',
    'const config: P.OpenVNConfig = parser.parseConfig("Game_name:OpenVN;");',
    'const styles: P.IOpenVNStyleObj = parser.parseScssToOpenVNStyleObj(".title { color: red; }");',
  ].join('\n');
  await fs.writeFile(
    join(all, 'check.cts'),
    'import P = require("@charaorigin/openvn-parser");' + code + types
  );
  const typeCheck = [
    'import * as P from "@charaorigin/openvn-parser";',
    'import { getRuntimeDir } from "@charaorigin/openvn-template";',
    'import { doctor } from "@charaorigin/openvn-builder";',
    'getRuntimeDir();',
    'doctor();',
    code,
    types,
  ].join('\n');
  await fs.writeFile(join(all, 'check.mts'), typeCheck);
  await run(
    all,
    local(resolve('packages/openvn')).resolve('typescript/bin/tsc'),
    '--noEmit',
    '--strict',
    '--module',
    'NodeNext',
    '--target',
    'es2020',
    'check.cts',
    'check.mts'
  );
  const parser = await install('parser', names[0]);
  const require = local(parser);
  const globals = {};
  runInNewContext(await fs.readFile(require.resolve(names[0] + '/global'), 'utf8'), globals);
  assert.deepEqual(Object.keys(globals), ['openvnParser']);
  const P = globals.openvnParser;
  const browserParser = new P.default(undefined, (x) => x, P.ADD_NEXT_ARG_LIST, P.SCRIPT_CONFIG);
  assert.equal(browserParser.parseScssToOpenVNStyleObj('.title { color: red; }').classNameStyles.title.trim(), 'color: red;');
  assert.equal(P.OPENVN_LINE_BREAK_MARK, ';_OPENVN_LINE_BREAK_');
  const parse = (P) =>
    new P.default(undefined, (x) => x, P.ADD_NEXT_ARG_LIST, P.SCRIPT_CONFIG).parse(
      'A:Hello;',
      'a',
      'a'
    );
  const esm = JSON.parse(
    await run(
      parser,
      '--input-type=module',
      '-e',
      'import * as P from "@charaorigin/openvn-parser"; console.log(JSON.stringify(' +
        code.slice(0, -1) +
        '))'
    )
  );
  assert.deepEqual(esm, JSON.parse(JSON.stringify(parse(require(names[0])))));
  assert.deepEqual(esm, JSON.parse(JSON.stringify(parse(globals.openvnParser))));
  const template = await install('template', names[1]);
  const locateRuntime = [
    'import { getRuntimeDir, getEngineManifestPath } from "@charaorigin/openvn-template";',
    'console.log(JSON.stringify([getRuntimeDir(), getEngineManifestPath()]));',
  ].join('\n');
  const runtime = JSON.parse(await run(template, '--input-type=module', '-e', locateRuntime));
  assert.equal((await read(runtime[1])).version, version);
  const { templateVersion } = await read('packages/openvn/package.json');
  assert.equal((await read(runtime[1])).openvnVersion, templateVersion);
  assert.equal((await read(join(runtime[0], 'game/template/template.json')))['openvn-version'], templateVersion);
  const site = join(template, 'site');
  await fs.cp(runtime[0], site, { recursive: true });
  await fs.cp(fixture, join(site, 'game'), { recursive: true, force: false });
  const dir = await install('builder', names[2]);
  await fs.cp(fixture, join(dir, 'game'), { recursive: true });
  const modules = join(dir, 'node_modules');
  const before = await manifest(join(modules, '@charaorigin'));
  const cli = async (...args) =>
    JSON.parse(await run(dir, npm, 'exec', '--', 'openvn-builder', ...args, '--json'));
  assert.equal((await cli('doctor')).exitCode, 0);
  assert.equal((await cli('inspect')).analysis.count, 3);
  assert.equal((await cli('build', '--target', 'project,web', '--dry-run')).exitCode, 0);
  const api = await import(pathToFileURL(join(modules, names[2], 'src/index.mjs')));
  const config = join(dir, 'openvn.build.json');
  await json(config, { schemaVersion: 1, singleHtml: { manifestUrl: 'https://example.org/manifest.json' } });
  assert.equal((await api.doctor({ config })).exitCode, 0);
  await assert.rejects(api.build({ config, outputDir: modules }), { code: 'UNSAFE_OUTPUT' });
  assert.equal((await api.inspect({ config }, { signal: AbortSignal.abort() })).exitCode, 130);
  console.log('Checking runtime');
  await play(site);
  console.log('Building project and web');
  const result = await cli('build', '--target', 'project,web,single-html');
  await fs.access(join(result.output, 'single-html/player/index.html'));
  assert.equal(result.exitCode, 0);
  assert.deepEqual(await manifest(join(modules, '@charaorigin')), before);
  await play(join(result.output, 'web'));
  const moved = join(root, '导出 project');
  await fs.rename(join(result.output, 'project'), moved);
  await run(moved, npm, 'ci', '--prefer-offline', '--no-audit', '--no-fund');
  await run(moved, npm, 'run', 'parser:build');
  const rebuilt = JSON.parse(
    await run(
      moved,
      'packages/builder/bin/openvn-builder.mjs',
      'build',
      '--target',
      'web',
      '--json'
    )
  );
  assert.equal(rebuilt.analysis.parserDigest, result.analysis.parserDigest);
  assert.equal(rebuilt.webDigest, result.webDigest);
}

try {
  await verifyCli();
  if (!process.argv.includes('--cli')) await verifyPackages();
  console.log('Verified', process.argv.includes('--cli') ? 'OpenVN CLI' : 'all packages', version);
} catch (error) {
  console.error(
    error.stdout?.match(/"message":"[^"]+/g) ?? error.stdout?.slice(-2200),
    error.stderr?.slice(-900)
  );
  throw Error(error.message.slice(-700));
} finally {
  registry.close();
  await fs.rm(root, { recursive: true, force: true, maxRetries: 4 });
}
