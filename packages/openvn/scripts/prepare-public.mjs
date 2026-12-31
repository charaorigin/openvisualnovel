import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve, dirname, relative, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateScreens } from './build-default-template-screens.mjs';
import { compileString } from 'sass';
import { packContent } from '../../builder/src/targets/content.mjs';
import { writePlayer } from './single-html.mjs';
import update from './update-engine-version.js';

const engine = resolve(import.meta.dirname, '..');
const original = join(engine, 'public');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

function child(root, path) {
  const resolved = resolve(root, path);
  const relativePath = relative(root, resolved);
  if (!relativePath || relativePath.startsWith('..') || isAbsolute(relativePath)) {
    throw Error('Invalid screen path ' + path);
  }
  return resolved;
}

function copy(from, to) {
  fs.cpSync(from, to, {
    recursive: true,
    filter: (path) => {
      if (fs.lstatSync(path).isSymbolicLink()) {
        throw Error('Unexpected link ' + path);
      }
      return true;
    },
  });
}

function variants(root) {
  const entries = [];
  if (fs.existsSync(root)) {
    for (const slot of fs.readdirSync(root, { withFileTypes: true })) {
      if (!slot.isDirectory()) {
        continue;
      }
      for (const id of fs.readdirSync(join(root, slot.name), { withFileTypes: true })) {
        if (id.isDirectory()) {
          entries.push(slot.name + '/' + id.name);
        }
      }
    }
  }
  return entries;
}

function matchesGeneratedScreen(generated, destination) {
  for (const filename of fs.readdirSync(generated)) {
    const original = join(generated, filename);
    const author = join(destination, filename);
    if (!fs.existsSync(author)) {
      return false;
    }
    if (!fs.readFileSync(original).equals(fs.readFileSync(author))) {
      return false;
    }
  }
  return true;
}

export function mergeScreens(generated, publicDir) {
  const template = join(publicDir, 'game/template');
  const screens = join(template, 'screens');
  const sources = {};
  for (const key of variants(generated)) {
    const destination = join(screens, key);
    const source = join(generated, key);
    if (!fs.existsSync(destination)) {
      copy(source, destination);
      sources[key] = 'generated';
    } else if (!matchesGeneratedScreen(source, destination)) {
      console.warn('保留同名作者界面', key);
    }
  }
  for (const key of variants(screens)) {
    const directory = join(screens, key);
    const manifest = read(join(directory, 'openvn-screen.json'));
    if (manifest.screen + '/' + manifest.variantId !== key) {
      throw Error('Screen ID mismatch ' + key);
    }
    const files = [manifest.entry];
    if (manifest.style) {
      files.push(manifest.style);
    }
    for (const file of files) {
      if (!file || !fs.statSync(child(directory, file)).isFile()) {
        throw Error('Invalid screen file ' + key);
      }
    }
    sources[key] ??= 'author';
  }
  const config = read(join(template, 'template.json'));
  const slots = new Set(variants(generated).map((name) => name.split('/')[0]));
  for (const [slot, id] of Object.entries(config.screens ?? {})) {
    if (!slots.has(slot) || !Object.hasOwn(sources, slot + '/' + id)) {
      throw Error('Unknown React screen ' + slot + '/' + id);
    }
  }
  return sources;
}

export function prepareOptionalAssets(publicDir) {
  const game = join(publicDir, 'game');
  const style = join(game, 'userStyleSheet.css');
  const animations = join(game, 'animation/animationTable.json');
  if (!fs.existsSync(style)) {
    fs.writeFileSync(style, '', { flag: 'wx' });
  }
  if (!fs.existsSync(animations)) {
    fs.mkdirSync(dirname(animations), { recursive: true });
    fs.writeFileSync(animations, '[]\n', { flag: 'wx' });
  }
}

function projectId() {
  const config = resolve(engine, '../../openvn.build.json');
  return (fs.existsSync(config) && read(config).product?.id) || 'com.example.openvndemo';
}

function compileAuthorStyles(game, sources) {
  for (const [key, source] of Object.entries(sources)) {
    if (source !== 'author') {
      continue;
    }
    const dir = join(game, 'template/screens', key);
    const manifest = read(join(dir, 'openvn-screen.json'));
    if (!manifest.style?.endsWith('.scss')) {
      continue;
    }
    const text = fs.readFileSync(child(dir, manifest.style), 'utf8');
    fs.writeFileSync(join(dir, 'openvn-compiled.css'), compileString(text).css);
  }
}

export async function prepare(work, gameId = projectId()) {
  const generated = join(work, 'generated-screens');
  const publicDir = join(work, 'public');
  const game = join(publicDir, 'game');
  await generateScreens(generated);
  copy(original, publicDir);
  prepareOptionalAssets(publicDir);
  const sources = mergeScreens(generated, publicDir);
  compileAuthorStyles(game, sources);
  update(publicDir);
  const { parseManifest } = await import('@charaorigin/openvn-engine');
  await packContent(game, join(publicDir, 'content'), gameId, parseManifest);
  fs.writeFileSync(join(work, 'screens.json'), JSON.stringify(sources));
  fs.writeFileSync(
    join(work, 'player.json'),
    JSON.stringify({
      gameId,
      ui: 'react',
      stage: 'pixi',
      manifestUrl: './content/manifest.json',
      authors: Object.keys(sources).filter((key) => sources[key] === 'author'),
    }),
  );
  return publicDir;
}

function rebuildReact() {
  const args = [
    process.env.npm_execpath,
    'run',
    'build',
    '--workspace',
    '@charaorigin/openvn-react',
  ];
  execFileSync(process.execPath, args, { windowsHide: true });
}

async function refreshPublic(session, publicDir) {
  const fresh = fs.mkdtempSync(join(session, 'next-'));
  try {
    const next = await prepare(fresh);
    // Vite 会持续监听 publicDir。Windows 下不能重命名被监听的目录。
    // 先在独立目录完成校验，再同步文件，保留监听器对应的目录。
    copy(next, publicDir);
    const entries = fs.readdirSync(publicDir, { recursive: true, withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) {
        continue;
      }
      const file = join(entry.parentPath, entry.name);
      const replacement = join(next, relative(publicDir, file));
      if (!fs.existsSync(replacement)) {
        fs.unlinkSync(file);
      }
    }
    fs.copyFileSync(join(fresh, 'player.json'), join(session, 'player.json'));
  } finally {
    fs.rmSync(fresh, { recursive: true, force: true, maxRetries: 3 });
  }
}

function watch(session, publicDir) {
  const react = resolve(engine, '../react/src');
  return {
    name: 'openvn-public',
    transformIndexHtml() {
      // 新增或移除作者屏幕后，每次刷新都要读取与当前分包匹配的配置。
      const config = read(join(session, 'player.json'));
      const serialized = JSON.stringify(config).replaceAll('<', '\\u003c');
      return [
        {
          tag: 'script',
          children: 'globalThis.__OPENVN_DEV_GAME__ = ' + serialized,
          injectTo: 'head',
        },
      ];
    },
    configureServer(server) {
      let queue = Promise.resolve();
      let timer;
      let reactChanged = false;

      async function reload() {
        if (reactChanged) {
          reactChanged = false;
          rebuildReact();
        }
        await refreshPublic(session, publicDir);
        server.ws.send({ type: 'full-reload' });
      }

      server.watcher.add([original, react]);
      server.watcher.on('all', (_, filename) => {
        // Vite 在 Windows 上也可能传入使用正斜杠的文件名。
        const path = resolve(filename);
        if (path.startsWith(react + sep)) {
          reactChanged = true;
        } else if (!path.startsWith(original + sep)) {
          return;
        }

        // 复制一个作者变体会触发多个文件事件，只在最后一次写入后重建。
        clearTimeout(timer);
        timer = setTimeout(() => {
          queue = queue.then(reload).catch(console.error);
        }, 120);
      });
      server.httpServer?.once('close', () => clearTimeout(timer));
    },
  };
}

async function main(mode, work, target, settings) {
  if (mode === 'prepare') {
    return prepare(work, target);
  }
  const { build, createServer } = await import('vite');
  const single = mode === 'single';
  const staticJs = mode === 'static-js';
  if (!work) {
    const base = resolve(engine, '../../.openvn/cache/dev');
    fs.mkdirSync(base, { recursive: true });
    work = fs.mkdtempSync(join(base, 'run-'));
    process.once('exit', () => fs.rmSync(work, { recursive: true, force: true }));
    await prepare(work);
  }
  const publicDir = join(work, 'public');
  const configPath = join(work, 'player.json');
  // The separately installed npm runtime receives loose game files after packaging.
  const config = fs.existsSync(configPath)
    ? read(configPath)
    : { gameId: 'openvn', ui: 'react', stage: 'pixi', loose: true };
  if (single) {
    Object.assign(config, JSON.parse(settings), { single: true });
  }
  if (staticJs) {
    delete config.manifestUrl;
    config.staticManifest = read(join(publicDir, 'content/manifest.json'));
  }
  const options = {
    root: engine,
    publicDir: single || staticJs ? false : publicDir,
    base: './',
    define: {
      __OPENVN_GAME__: mode === 'dev' ? 'globalThis.__OPENVN_DEV_GAME__' : JSON.stringify(config),
      __OPENVN_CUSTOM__: Boolean(config.loose || config.authors?.length || mode === 'dev'),
    },
  };
  if (single || staticJs) {
    const result = await build({
      ...options,
      build: {
        write: false,
        cssCodeSplit: false,
        assetsInlineLimit: Infinity,
        rollupOptions: { output: { inlineDynamicImports: true } },
      },
    });
    return writePlayer(result, staticJs ? target : join(target, 'player'));
  }
  if (mode === 'bundle') {
    return build({ ...options, build: { outDir: join(work, 'web-base'), emptyOutDir: false } });
  }
  if (mode === 'build') {
    return build(options);
  }
  const server = await createServer({
    ...options,
    plugins: [watch(work, publicDir)],
    server: process.env.OPENVN_TEST_PORT
      ? { host: '127.0.0.1', port: Number(process.env.OPENVN_TEST_PORT), strictPort: true }
      : { host: true, port: 3000 },
  });
  for (const event of ['SIGINT', 'SIGTERM']) {
    process.once(event, async () => {
      await server.close();
      process.exit();
    });
  }
  await server.listen();
  server.printUrls();
}
if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  await main(...process.argv.slice(2));
}
