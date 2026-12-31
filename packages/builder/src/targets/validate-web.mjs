import fs from 'node:fs/promises';
import { dirname, join, posix } from 'node:path';
import { manifest, read } from '../tools/hash.mjs';

const required = [
  'game/config.txt',
  'game/scene/start.txt',
  'game/template/template.json',
  'openvn-host.js',
  'openvn-engine.json',
  'manifest.json',
  'openvn-serviceworker.js',
];

export async function checkPublicInputs(directory, runtime = false) {
  for (const name of required) {
    if (runtime && ['game/config.txt', 'game/scene/start.txt'].includes(name)) continue;
    const file = await fs.stat(join(directory, name));
    if (!file.isFile() || !file.size) throw Error('Empty public file: ' + name);
  }
}

export async function checkPublic(directory, engine, signal, runtime) {
  await checkPublicInputs(directory, runtime);
  const metadata = await read(join(directory, 'openvn-engine.json'));
  if (!engine.version || metadata.version !== engine.version) {
    throw Error('Engine version mismatch');
  }
  if (!engine.templateVersion || metadata.openvnVersion !== engine.templateVersion) {
    throw Error('Template version mismatch in openvn-engine.json');
  }
  return manifest(directory, signal);
}

function checkReference(files, source, value) {
  const reference = value.trim();
  if (/^(data:|https?:\/\/|#)/i.test(reference)) return;
  const path = decodeURIComponent(reference.split(/[?#]/)[0]);
  const resolved = posix.join(posix.dirname(source), path);
  if (/^(?:[\\/]|[a-z]+:)/i.test(path) || path.includes('\\') || resolved.startsWith('../')) {
    throw Error('Non-relative asset: ' + source + ' → ' + reference);
  }
  // 在 Windows 上也按实际大小写匹配 Linux 静态站点的路径。
  if (!files.has(resolved)) throw Error('Missing asset: ' + source + ' → ' + reference);
}

function checkMarkup(files, source, content) {
  if (source === 'index.html') {
    const markup = content.replace(/<!--[\s\S]*?-->/g, '');
    for (const [, reference] of markup.matchAll(
      /<(?:script|link|img)\b[^>]*?\b(?:src|href)=["']([^"']+)["']/gi,
    )) {
      checkReference(files, source, reference);
    }
    if (!/<script\b[^>]*src=["']\.\/openvn-host\.js["']/i.test(markup)) {
      throw Error('Missing relative host script');
    }
  }
  if (source.endsWith('.css')) {
    const css = content.replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, reference] of css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)) {
      checkReference(files, source, reference);
    }
  }
}

export async function validate(root, engine, signal, staged, sourceRoot, runtime) {
  await fs.access(join(root, 'index.html'));
  const result = await checkPublic(root, engine, signal, runtime);
  const files = new Map(result.files.map((file) => [file.path, file.sha256]));

  // 公共目录包含作者插件和未被脚本引用的素材，逐文件比较以发现遗漏或覆盖。
  for (const file of staged?.files ?? []) {
    if (files.get(file.path) !== file.sha256) throw Error('Public file changed: ' + file.path);
  }
  const app = await read(join(root, 'manifest.json'));
  for (const icon of app.icons ?? []) checkReference(files, 'manifest.json', icon.src);

  const privatePaths = [dirname(root), sourceRoot]
    .filter(Boolean)
    .flatMap((path) => [path, path.replaceAll('\\', '/'), path.replaceAll('\\', '\\\\')]);
  for (const path of files.keys()) {
    signal?.throwIfAborted();
    if (
      /(^|\/)(?:\.openvn|\.git|node_modules|\.env(?:\..*)?|\.npmrc|local\.properties|.*\.(?:log|keystore|jks|p12|pem))(\/|$)/i.test(
        path,
      )
    ) {
      throw Error('Private file: ' + path);
    }
    if (!/\.(?:html|m?js|css|scss|json|txt|svg)$/i.test(path)) continue;
    const content = await fs.readFile(join(root, path), 'utf8');
    if (privatePaths.some((prefix) => content.includes(prefix)))
      throw Error('Local build path: ' + path);
    checkMarkup(files, path, content);
  }
  return {
    ...result,
    root,
    engineVersion: engine.version,
    templateVersion: engine.templateVersion,
  };
}
