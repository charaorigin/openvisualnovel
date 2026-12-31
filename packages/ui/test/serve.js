import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname } from 'node:path';

const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const type = types[extname(pathname)];
  if (!type || !(pathname.startsWith('/src/') || pathname.startsWith('/test/fixtures/'))) {
    response.writeHead(404).end();
    return;
  }
  try {
    const file = await readFile('.' + pathname);
    response.writeHead(200, { 'Content-Type': type + '; charset=utf-8' }).end(file);
  } catch {
    response.writeHead(404).end();
  }
}).listen(Number(process.argv[2]), '127.0.0.1');
