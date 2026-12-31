import fs from 'node:fs/promises';
import { join } from 'node:path';
import { manifest } from '../tools/hash.mjs';
import { preparePlayer } from './web-base.mjs';
import { writeStaticPacks } from './content.mjs';

export async function web(ctx, dest, host = 'web') {
  const { base, signal } = ctx;
  if (host === 'web' && ctx.c.web.staticJs) {
    const { buildWork, engineDir, runNode } = await preparePlayer(ctx);
    ctx.stage = 'static-js';
    await runNode(engineDir, 'scripts/prepare-public.mjs', 'static-js', buildWork, dest);
    await writeStaticPacks(join(buildWork, 'public/content'), join(dest, 'content'), signal);
    ctx.webDigest = (await manifest(dest, signal)).digest;
    return;
  }
  await fs.cp(base.root, dest, { recursive: true });
  if ((await manifest(dest, signal)).digest !== base.digest) throw Error('Web copy mismatch');
  if (host !== 'web')
    await fs.writeFile(
      join(dest, 'openvn-host.js'),
      'window.OPENVN_HOST = ' + JSON.stringify(host) + ';\n',
    );
}
