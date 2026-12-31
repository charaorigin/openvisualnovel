import fs from 'node:fs/promises';
import { dirname } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { safeChild, fail } from '../config/paths.mjs';

export async function renameOutput(source, destination) {
  // Windows 可能短暂持有刚刚写入的 ZIP 或目录句柄。只重试占用错误，绝不覆盖旧版本。
  for (let attempt = 0; ; attempt++) {
    try {
      await fs.lstat(destination);
      fail('ALREADY_EXISTS', destination, 1);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }

    try {
      await fs.rename(source, destination);
      return;
    } catch (error) {
      if (attempt >= 8 || !['EPERM', 'EBUSY', 'EACCES'].includes(error.code)) throw error;
      await delay(Math.min(5000, 100 * 2 ** attempt));
    }
  }
}

export async function publish(ctx) {
  const { c, runId, deliver } = ctx;
  await ctx.verify();
  const out = safeChild(c.outputDir, c.product.id, c.product.version, runId);
  await fs.mkdir(dirname(out), { recursive: true });
  await renameOutput(deliver, out);
  return out;
}
