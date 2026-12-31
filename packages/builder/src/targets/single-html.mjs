import fs from 'node:fs/promises';
import { join } from 'node:path';
import { preparePlayer } from './web-base.mjs';
import { manifest } from '../tools/hash.mjs';

export async function singleHtml(ctx, dest) {
  const { buildWork, engineDir, runNode } = await preparePlayer(ctx);
  const content = join(buildWork, 'public/content');
  const deployed = join(dest, 'content');
  ctx.stage = 'single-html';
  await runNode(
    engineDir,
    'scripts/prepare-public.mjs',
    'single',
    buildWork,
    dest,
    JSON.stringify(ctx.c.singleHtml),
  );
  await fs.cp(content, deployed, { recursive: true });
  ctx.stage = 'validate';
  const original = await manifest(content, ctx.signal);
  if (original.digest !== (await manifest(deployed, ctx.signal)).digest) {
    throw Error('Invalid single HTML content copy');
  }
  const player = await fs.readdir(join(dest, 'player'));
  if (player.length !== 1 || player[0] !== 'index.html') {
    throw Error('Unexpected player files');
  }
}
