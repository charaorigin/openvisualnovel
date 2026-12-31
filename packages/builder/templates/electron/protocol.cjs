const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const { Readable } = require('node:stream');
const { protocol } = require('electron');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.txt': 'text/plain; charset=utf-8',
};

function fileFor(root, requestUrl) {
  const url = new URL(requestUrl);
  if (url.protocol !== 'app:' || url.host !== 'game' || url.username || url.password)
    throw new Error('Invalid app origin');
  let decoded;
  try {
    decoded = decodeURIComponent(url.pathname);
  } catch {
    throw new Error('Invalid URL encoding');
  }
  if (decoded.includes(':') || decoded.includes('\\') || decoded.includes('\0'))
    throw new Error('Invalid path');
  const relative = decoded.replace(/^\/+/, '');
  const file = path.resolve(root, relative);
  const base = path.resolve(root) + path.sep;
  if (file !== path.resolve(root) && !file.startsWith(base))
    throw new Error('Path escapes app root');
  return file;
}

async function responseFor(root, request) {
  if (request.method !== 'GET' && request.method !== 'HEAD')
    return new Response('Method Not Allowed', { status: 405 });
  let file;
  try {
    file = fileFor(root, request.url);
  } catch (error) {
    return new Response(error.message, { status: 403 });
  }
  let stat;
  try {
    const resolved = await fsp.realpath(file);
    const relative = path.relative(await fsp.realpath(root), resolved);
    if (relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) {
      return new Response(null, { status: 403 });
    }
    file = resolved;
    stat = await fsp.stat(file);
  } catch {
    return new Response('Not Found', { status: 404 });
  }
  if (!stat.isFile()) return new Response('Not Found', { status: 404 });
  const size = stat.size;
  const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
  const headers = {
    'Content-Type': type,
    'Accept-Ranges': 'bytes',
    'Content-Length': String(size),
    'Cache-Control': 'no-store',
  };
  const range = request.headers.get('range');
  let start = 0,
    end = size - 1,
    status = 200;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match) return new Response('Invalid range', { status: 416 });
    if (match[1]) start = Number(match[1]);
    if (match[1] && match[2]) end = Number(match[2]);
    else end = size - 1;
    if (!match[1]) start = Math.max(0, size - Number(match[2] || 0));
    if (start < 0 || start >= size || end < start)
      return new Response('Range Not Satisfiable', { status: 416 });
    end = Math.min(end, size - 1);
    status = 206;
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
    headers['Content-Length'] = String(end - start + 1);
  }
  if (!size || request.method === 'HEAD') return new Response(null, { status, headers });
  const body = Readable.toWeb(fs.createReadStream(file, { start, end }));
  return new Response(body, { status, headers });
}

function registerAppProtocol(root) {
  protocol.handle('app', (request) => responseFor(root, request));
}
module.exports = { registerAppProtocol, fileFor };
