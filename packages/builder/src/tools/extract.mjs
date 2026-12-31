import { createWriteStream } from 'node:fs';
import fs from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { promisify } from 'node:util';
import yauzl from 'yauzl';
import { safeChild } from '../config/paths.mjs';

export async function extract(archive, destination) {
  await fs.mkdir(destination);
  const seen = new Set();
  const zip = await promisify(yauzl.open)(archive, { lazyEntries: true, strictFileNames: true });
  try {
    await new Promise((resolve, reject) => {
      zip.once('end', resolve);
      zip.on('error', reject);
      zip.on('entry', (entry) => {
        async function unpack() {
          const key = entry.fileName.normalize().toLowerCase();
          const mode = (entry.externalFileAttributes >>> 16) & 0o170000;
          if (seen.has(key) || (mode && mode !== 0o100000) ||
              key.split('/').some(part => !part || part === '.' || part === '..' || /[:\\]|[. ]$/.test(part)))
            throw Error('Invalid archive entry ' + key);
          seen.add(key);
          const file = safeChild(destination, entry.fileName);
          await fs.mkdir(dirname(file), { recursive: true });
          const stream = await promisify(zip.openReadStream.bind(zip))(entry);
          await pipeline(stream, createWriteStream(file, { flags: 'wx' }));
          if (entry.fileName.endsWith('/gradlew')) await fs.chmod(file, 0o755);
          zip.readEntry();
        }
        unpack().catch(reject);
      });
      zip.readEntry();
    });
  } finally {
    zip.close();
  }
}
