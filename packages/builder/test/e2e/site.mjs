import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs/promises';
import { extname, join } from 'node:path';
import { once } from 'node:events';
import { execFileSync } from 'node:child_process';
import { safeChild } from '../../src/config/paths.mjs';

const types = {
  '.html': 'text/html',
  '.txt': 'text/plain',
  '.css': 'text/css',
  '.scss': 'text/plain',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
};

export async function certificate(temp) {
  const key = join(temp, 'test.key');
  const cert = join(temp, 'test.crt');
  const config = join(temp, 'openssl.cnf');
  await fs.writeFile(config, '[req]\ndistinguished_name = subject\n[subject]\n');
  execFileSync(
    'openssl',
    [
      'req',
      '-config',
      config,
      '-x509',
      '-newkey',
      'rsa:2048',
      '-nodes',
      '-days',
      '1',
      '-subj',
      '/CN=openvn.test',
      '-addext',
      'subjectAltName=DNS:openvn.test',
      '-keyout',
      key,
      '-out',
      cert,
    ],
    { windowsHide: true, stdio: 'pipe' },
  );
  return { key: await fs.readFile(key), cert: await fs.readFile(cert) };
}

export async function serve(directory, prefix, tls) {
  let root = directory;
  const server = tls ? https.createServer(tls) : http.createServer();
  server.on('request', async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      if (!pathname.startsWith(prefix)) throw Error('Outside mount');
      const file = safeChild(root, pathname.slice(prefix.length) || 'index.html');
      const contents = await fs.readFile(file);
      response.writeHead(200, {
        'Content-Type': types[extname(file)] || 'application/octet-stream',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      });
      response.end(contents);
    } catch {
      response.writeHead(404, { 'Content-Type': 'text/plain' });
      response.end('Not found');
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = tls ? 'https://openvn.test' : 'http://127.0.0.1';
  return {
    url: origin + ':' + server.address().port + prefix,
    replace(next) {
      root = next;
    },
    close() {
      server.close();
      server.closeAllConnections();
    },
  };
}
