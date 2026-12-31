import { createServer } from 'node:http';
import { readFile, copyFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const root = import.meta.dirname;
const content = join(root, 'content');

// 只在准备示例时使用仓库依赖。生成后可用任意静态 HTTP 服务托管。
async function prepare() {
  const { build } = await import('esbuild');
  const { parseManifest } = await import('@charaorigin/openvn-engine');
  const { packContent } = await import('../../packages/builder/src/targets/content.mjs');

  const lib = join(root, 'lib');
  await mkdir(lib, { recursive: true });
  const entries = {
    engine: [
      "export { createEngine } from '@charaorigin/openvn-engine';",
      "export { createBrowserResources, indexedStorage } from '@charaorigin/openvn-engine/browser';",
    ],
    ui: [
      "export { createLanguageSelector, createLoading, createTitle, createTextbox, createChoices } from '@charaorigin/openvn-ui';",
      "export { createSaveController, createSaveSlots, createOptions, createGlobalDialog } from '@charaorigin/openvn-ui';",
      "export { createBacklog, createFlowchart, createExtra, createBottomControlPanel } from '@charaorigin/openvn-ui';",
      "export { createDomStage } from '@charaorigin/openvn-ui/stage';",
    ],
  };
  for (const [name, lines] of Object.entries(entries)) {
    await build({
      stdin: { contents: lines.join('\n'), resolveDir: root },
      platform: 'browser',
      format: 'esm',
      bundle: true,
      define: { global: 'globalThis' },
      outfile: join(lib, name + '.js'),
    });
  }
  await copyFile(new URL(import.meta.resolve('@charaorigin/openvn-ui/styles.css')), join(lib, 'ui.css'));
  const manifest = await packContent(join(root, 'game'), content, 'openvn.html.lighthouse', parseManifest);
  console.log('已生成浏览器模块及资源包', manifest.release);
}

async function serve() {
  const manifest = JSON.parse(await readFile(join(content, 'manifest.json'), 'utf8'));
  // 限定公开文件，作品源文件和服务脚本不对浏览器开放。
  const files = new Map([
    ['/index.html', 'text/html; charset=utf-8'],
    ['/lib/engine.js', 'text/javascript; charset=utf-8'],
    ['/lib/ui.js', 'text/javascript; charset=utf-8'],
    ['/lib/ui.css', 'text/css; charset=utf-8'],
    ['/content/manifest.json', 'application/json; charset=utf-8'],
  ]);
  for (const pack of manifest.packs) {
    files.set('/content/' + manifest.base + pack.path, 'application/octet-stream');
  }

  const server = createServer(async (request, response) => {
    const path = request.url.split('?')[0];
    const file = path === '/' ? '/index.html' : path;
    if (!files.has(file)) return response.writeHead(404).end();
    try {
      const bytes = await readFile(join(root, file));
      // .pack 是引擎自行校验和解压的原始字节，不加 Content-Encoding。
      response.writeHead(200, {
        'Content-Type': files.get(file),
        'Content-Length': bytes.length,
        'Cache-Control': 'no-store',
      });
      response.end(bytes);
    } catch (error) {
      console.error(error.message);
      response.writeHead(500).end('Cannot read example file');
    }
  });

  server.listen(Number(process.env.PORT ?? 4173), '127.0.0.1', () => {
    console.log('灯塔来信  http://127.0.0.1:' + server.address().port + '/');
  });
}

if (!process.argv.includes('--static')) await prepare();
if (!process.argv.includes('--build')) await serve();
