import { realpathSync, existsSync, lstatSync } from 'node:fs';
import { resolve, relative, dirname, basename, parse, isAbsolute } from 'node:path';
import { homedir } from 'node:os';

export function fail(code, message = code, exitCode = 2) {
  throw Object.assign(Error(message), { code, exitCode });
}

export function canonical(path) {
  if (existsSync(path)) return realpathSync(path);
  if (dirname(path) === path) fail('INVALID_PATH', path);
  return resolve(canonical(dirname(path)), basename(path));
}

export function inside(parent, path) {
  const r = relative(parent, path);
  return !isAbsolute(r) && !/^(\.\.)([\\/]|$)/.test(r);
}

export function guard(c) {
  const out = canonical(c.outputDir);
  const protectedDirs = [
    c.engineDir,
    c.gameDir,
    resolve(c.root, 'packages'),
    resolve(c.root, 'node_modules'),
    resolve(import.meta.dirname, '../..'),
  ].filter(Boolean).map(canonical);
  if (
    [parse(out).root, canonical(homedir()), c.root].includes(out) ||
    inside(out, c.root) ||
    /(^|[\\/])node_modules([\\/]|$)/i.test(out) ||
    protectedDirs.some((d) => inside(out, d) || inside(d, out))
  )
    fail('UNSAFE_OUTPUT', out);
  for (const p of [c.engineDir, c.gameDir])
    if (p && lstatSync(p, { throwIfNoEntry: false })?.isSymbolicLink()) fail('INPUT_LINK', p);
  c.outputDir = out;
  return c;
}

export function safeChild(root, ...keys) {
  const p = resolve(root, ...keys);
  if (!inside(root, p) || canonical(p) !== p) fail('UNSAFE_PATH', p);
  return p;
}
