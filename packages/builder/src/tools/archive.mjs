import { createWriteStream } from 'node:fs';
import { join, basename } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { createHash } from 'node:crypto';
import yazl from 'yazl';
import yauzl from 'yauzl';
import { manifest } from './hash.mjs';

export async function verify(path, files, signal) {
  const remaining = new Map(files.map((f) => [f.path, f.sha256]));
  const zip = await new Promise((ok, bad) =>
    yauzl.open(path, { lazyEntries: true, strictFileNames: true }, (err, z) => (err ? bad(err) : ok(z))),
  );
  try {
    await new Promise((ok, bad) => {
      zip.on('error', bad);
      zip.on('end', () =>
        remaining.size ? bad(Error('Missing archive entry ' + remaining.keys().next().value)) : ok(),
      );
      zip.on('entry', (entry) => {
        if (!remaining.has(entry.fileName)) return bad(Error('Unexpected entry ' + entry.fileName));
        zip.openReadStream(entry, (err, stream) => {
          if (err) return bad(err);
          const hash = createHash('sha256');
          pipeline(stream, hash, { signal })
            .then(() => {
              if (hash.digest('hex') !== remaining.get(entry.fileName))
                return bad(Error('Archive mismatch ' + entry.fileName));
              remaining.delete(entry.fileName);
              zip.readEntry();
            })
            .catch(bad);
        });
      });
      zip.readEntry();
    });
  } finally {
    zip.close();
  }
}

export async function archive(root, signal) {
  const { files } = await manifest(root, signal);
  const path = root + '.zip',
    zip = new yazl.ZipFile();
  for (const f of files)
    zip.addFile(join(root, f.path), f.path, {
      mode: basename(f.path) === 'gradlew' ? 0o100755 : 0o100644,
    });
  zip.on('error', (e) => zip.outputStream.destroy(e));
  const writing = pipeline(zip.outputStream, createWriteStream(path, { flags: 'wx' }), { signal });
  zip.end();
  await writing;
  await verify(path, files, signal);
}
