import { once } from 'node:events';
import fs from 'node:fs/promises';
import { createServer } from 'node:https';
import { join } from 'node:path';
import { test as base, expect } from '@playwright/test';
import { serve } from '../../packages/builder/test/e2e/site.mjs';

type Mode = 'normal' | 'delay' | 'corrupt' | 'no-cors' | 'offline';

async function assetServer(directory: string) {
  const cert = process.env.OPENVN_CERT!;
  const server = createServer({
    key: await fs.readFile(join(cert, 'test.key')),
    cert: await fs.readFile(join(cert, 'test.crt')),
  });
  const manifest = JSON.parse(
    await fs.readFile(join(directory, 'content/manifest.json'), 'utf8'),
  );
  const last = manifest.packs.at(-1).path;
  let release!: () => void;
  const delayed = new Promise<void>((resolve) => {
    release = resolve;
  });
  const requests: string[] = [];
  let mode: Mode = 'normal';

  server.on('request', async (req, res) => {
    const path = new URL(req.url!, 'https://127.0.0.1').pathname;
    requests.push(path);
    if (mode === 'offline') {
      return res.destroy();
    }
    if (mode !== 'no-cors') {
      res.setHeader('Access-Control-Allow-Origin', '*');
    }
    const player = path === '/index.html';
    if (!player && !path.startsWith('/content/')) {
      return res.writeHead(404).end();
    }
    try {
      const bytes = await fs.readFile(join(directory, player ? 'player/index.html' : path));
      if (path.endsWith(last)) {
        if (mode === 'delay') {
          await delayed;
        }
        if (mode === 'corrupt') {
          bytes[0] ^= 1;
        }
      }
      res.setHeader('Content-Type', player ? 'text/html' : 'application/octet-stream');
      res.end(bytes);
    } catch {
      res.writeHead(404).end();
    }
  });
  server.listen(42819, '127.0.0.1');
  await once(server, 'listening');
  return {
    requests,
    last,
    release,
    setMode(next: Mode) {
      mode = next;
    },
    async close() {
      release();
      server.closeAllConnections();
      await new Promise<void>((resolve) => server.close(() => resolve()));
    },
  };
}

export const test = base.extend<{
  assets: Awaited<ReturnType<typeof assetServer>>;
  web: string;
}>({
  assets: async ({}, use) => {
    const server = await assetServer(join(process.env.OPENVN_SITE!, 'single-html'));
    try {
      await use(server);
    } finally {
      await server.close();
    }
  },
  web: async ({}, use) => {
    const site = await serve(join(process.env.OPENVN_SITE!, 'web'), '/games/demo/');
    try {
      await use(site.url);
    } finally {
      site.close();
    }
  },
});
export { expect };
