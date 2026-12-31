import { createServer } from 'node:http';
import { once } from 'node:events';
import { build } from 'esbuild';
import { sampleRelease } from '../fixtures/packs/samples.mjs';

export async function serve() {
  const result = await build({
    entryPoints: ['test/browser/client.mjs'],
    bundle: true,
    write: false,
    platform: 'browser',
    define: { global: 'globalThis' },
  });
  const script = result.outputFiles[0].contents;
  const requests = [];
  let release = sampleRelease();
  let disconnect = false;

  const server = createServer((request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    if (request.url === '/') {
      response.setHeader('Content-Type', 'text/html');
      response.end('<!doctype html><meta charset="utf-8"><script src="/client.js"></script>');
      return;
    }
    if (request.url === '/client.js') {
      response.setHeader('Content-Type', 'text/javascript');
      response.end(script);
      return;
    }
    if (request.url === '/manifest.json') {
      requests.push('manifest');
      response.setHeader('Content-Type', 'application/json');
      response.end(JSON.stringify(release.manifest));
      return;
    }
    const file = request.url.slice('/files/'.length);
    const bytes = release.contents.get(file);
    if (!bytes) {
      response.writeHead(404);
      response.end();
      return;
    }
    requests.push(file);
    response.setHeader('Content-Type', 'application/octet-stream');
    response.setHeader('Content-Length', bytes.length);
    if (disconnect && file === 'cover.pack') {
      disconnect = false;
      response.write(bytes.subarray(0, 3), () => response.destroy());
      return;
    }
    response.end(bytes);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return {
    url: 'http://127.0.0.1:' + server.address().port,
    requests,
    publish(version, fault) {
      requests.length = 0;
      release = sampleRelease(version, fault);
      disconnect = fault === 'disconnect';
    },
    close() {
      server.closeAllConnections();
      return new Promise((resolve) => server.close(resolve));
    },
  };
}
