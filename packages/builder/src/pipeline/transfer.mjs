import { join } from 'node:path';
import { digest, hash, manifest, read } from '../tools/hash.mjs';
import { extract } from '../tools/extract.mjs';

export async function describeTransfer(config, commit, webDigest, archive) {
  const engine = await read(join(config.engineDir, 'package.json'));
  const settings = digest(JSON.stringify(await read(join(config.root, 'openvn.build.json'))));
  return {
    commit,
    engineVersion: engine.version,
    configDigest: settings,
    webDigest,
    archiveDigest: await hash(archive),
  };
}

export async function restoreBase(ctx, directory, commit, expectedDigest) {
  const descriptor = await read(join(directory, 'transfer.json'));
  const archive = join(directory, 'web.zip');
  const current = await describeTransfer(ctx.c, commit, descriptor.webDigest, archive);
  const actual = digest(JSON.stringify(current));
  if (
    !commit ||
    actual !== expectedDigest ||
    JSON.stringify(current) !== JSON.stringify(descriptor)
  ) {
    throw Error('Web transfer metadata mismatch');
  }
  const root = ctx.paths?.sharedWeb ?? join(ctx.work, 'shared-web');
  await extract(archive, root);
  const base = await manifest(root, ctx.signal);
  if (base.digest !== descriptor.webDigest) {
    throw Error('Web transfer content mismatch');
  }
  return { ...base, root, engineVersion: current.engineVersion };
}
