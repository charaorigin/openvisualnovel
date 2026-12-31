import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fail } from '../config/paths.mjs';

export const digest = (v) => createHash('sha256').update(v).digest('hex');

export async function hash(path) {
  const h = createHash('sha256');
  for await (const chunk of createReadStream(path)) h.update(chunk);
  return h.digest('hex');
}

export const read = async (path) => JSON.parse(await fs.readFile(path, 'utf8'));

export async function json(path, data) {
  await fs.mkdir(dirname(path), { recursive: true });
  await fs.writeFile(path + '.tmp', JSON.stringify(data, null, 2) + '\n', { flag: 'wx' });
  await fs.rename(path + '.tmp', path);
}

export async function walk(root, skip = () => false, prefix = '') {
  const out = [];
  if (!(await fs.lstat(root)).isDirectory()) fail('INPUT_LINK', root, 1);
  for (const name of (await fs.readdir(root)).sort()) {
    const key = prefix + name,
      p = join(root, name);
    if (skip(key)) continue;
    if (/[<>:"\\|?*\x00-\x1f]|[. ]$|^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(name))
      fail('INVALID_FILENAME', key, 1);
    const st = await fs.lstat(p);
    if (st.isDirectory()) out.push(...(await walk(p, skip, key + '/')));
    else if (st.isFile()) out.push(key);
    else fail('INPUT_LINK', key, 1);
  }
  return out;
}

export async function manifest(root, signal) {
  const files = [];
  for (const path of (await walk(root)).sort()) {
    signal?.throwIfAborted();
    const p = join(root, path);
    files.push({ path, bytes: (await fs.stat(p)).size, sha256: await hash(p) });
  }
  return { files, digest: digest(JSON.stringify(files)) };
}
