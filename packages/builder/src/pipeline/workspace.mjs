import fs from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { safeChild, fail } from '../config/paths.mjs';
import { json, read } from '../tools/hash.mjs';

export async function workspace(c) {
  const base = safeChild(c.outputDir, '.work');
  await fs.mkdir(base, { recursive: true });
  const created = new Date().toISOString(),
    token = randomUUID();
  let runId, work;
  for (;;) {
    runId = created.replace(/[:.]/g, '-') + '-' + randomUUID().slice(0, 8);
    work = safeChild(base, runId);
    try {
      await fs.mkdir(work);
      break;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
    }
  }
  await json(join(work, 'state.json'), { runId, token, created, stage: 'allocated' });
  async function verify() {
    const owner = await read(safeChild(base, runId, 'state.json'));
    if (owner.runId !== runId || owner.token !== token) fail('OWNER_MISMATCH', runId, 1);
  }
  async function setStage(stage) {
    await verify();
    await json(safeChild(base, runId, 'state.json'), { runId, token, created, stage });
  }
  return {
    runId,
    created,
    work,
    setStage,
    paths: {
      input: join(work, 'input'),
      analysis: join(work, 'analysis'),
      sharedWeb: join(work, 'shared-web'),
      targets: join(work, 'targets'),
      staging: join(work, 'staging'),
      diagnostics: join(work, 'diagnostics'),
    },
    verify,
    async discard(...parts) {
      await verify();
      const path = safeChild(work, ...parts);
      if (path === work) fail('UNSAFE_PATH', path);
      await fs.rm(path, { recursive: true, force: true, maxRetries: 5, retryDelay: 250 });
    },
    async cleanup() {
      await verify();
      await fs.rm(work, { recursive: true, maxRetries: 5, retryDelay: 250 });
    },
  };
}

// 在释放输入快照前，给每个原生目标保留独立的模板副本。
export async function prepareHost(ctx, id) {
  const host = safeChild(ctx.paths.targets, id, 'host');
  const template = safeChild(ctx.source, 'packages/builder/templates', id);
  await fs.cp(template, host, { recursive: true, force: false, errorOnExist: true });
  return host;
}
