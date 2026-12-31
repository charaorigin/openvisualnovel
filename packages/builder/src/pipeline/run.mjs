import fs from 'node:fs/promises';
import { join } from 'node:path';
import { workspace, prepareHost } from './workspace.mjs';
import { json } from '../tools/hash.mjs';
import { snapshot } from './snapshot.mjs';
import { report } from './report.mjs';
import { publish, renameOutput } from './publish.mjs';
import { archive } from '../tools/archive.mjs';
import { fail } from '../config/paths.mjs';

function shouldArchive(config, id) {
  return (id === 'single-html' ? config.singleHtml : config[id])?.archive;
}

async function execute(ctx, id) {
  const { requested, checks, c, paths, deliver, signal } = ctx;
  const errors = checks.filter((x) => x.status === 'error');
  if (id === 'snapshot') {
    ctx.input = await (ctx.handlers.snapshot ?? snapshot)(ctx);
    return;
  }
  if (id === 'analysis') {
    const analyze =
      ctx.handlers.analysis ?? (await import('../analysis/index-scenes.mjs')).analyze;
    ctx.index = await analyze(ctx);
    if (requested.includes(id)) {
      await renameOutput(ctx.analysis, join(deliver, id));
    }
    return;
  }
  if (id === 'web-base') {
    if (
      !ctx.tasks.some(
        (task) => task.deps.includes(id) && !errors.some((e) => e.target === task.id),
      )
    ) {
      fail('NO_RUNTIME', '运行目标前置条件不满足', 1);
    }
    const buildBase =
      ctx.handlers?.['web-base'] ?? (await import('../targets/web-base.mjs')).webBase;
    ctx.basePromise ??= buildBase(ctx);
    ctx.base = await ctx.basePromise;
    // project 已先行封存。单个宿主的模板错误只阻断对应平台。
    for (const target of requested) {
      if (
        !['android', 'electron'].includes(target) ||
        ctx.handlers[target] ||
        errors.some((e) => e.target === target)
      ) {
        continue;
      }
      signal?.throwIfAborted();
      try {
        ctx.hosts.set(target, await prepareHost(ctx, target));
      } catch (error) {
        ctx.hostErrors.set(target, error);
      }
    }
    // 独立播放器可能排在原生宿主后面，仍需使用快照中的 Vite。
    if (!requested.includes('single-html') && !(requested.includes('web') && c.web.staticJs)) {
      ctx.stage = 'input-cleanup';
      await ctx.discard('input');
    }
    return;
  }
  if (ctx.hostErrors.has(id)) {
    ctx.stage = id + '-template';
    throw ctx.hostErrors.get(id);
  }
  const dest = join(paths.targets, id, 'output');
  // 目标目录和归档都验证完成后，才能进入待发布目录。
  const exportName = id === 'single-html' ? 'singleHtml' : id;
  const buildTarget = ctx.handlers[id] ?? (await import('../targets/' + id + '.mjs'))[exportName];
  const metadata = await buildTarget(ctx, dest, ctx.hosts.get(id));
  signal?.throwIfAborted();
  if (shouldArchive(c, id)) {
    await archive(dest, signal);
  }
  signal?.throwIfAborted();
  ctx.stage = id + '-stage';
  await renameOutput(dest, join(deliver, id));
  if (shouldArchive(c, id)) {
    await renameOutput(dest + '.zip', join(deliver, id + '.zip'));
  }
  return metadata;
}

function artifactsFor(task, config) {
  if (task.state !== 'succeeded') {
    return [];
  }
  if (task.metadata?.artifacts) {
    return task.metadata.artifacts;
  }
  const artifacts = [task.id + '/'];
  if (shouldArchive(config, task.id)) {
    artifacts.push(task.id + '.zip');
  }
  return artifacts;
}

export async function run(plan, hooks = {}, handlers = {}) {
  const { c, tasks, requested, checks } = plan;
  const ws = await workspace(c);
  const { work, runId } = ws;
  const ctx = {
    ...plan,
    handlers,
    ...ws,
    source: ws.paths.input,
    analysis: ws.paths.analysis,
    deliver: ws.paths.staging,
    hosts: new Map(),
    hostErrors: new Map(),
    signal: hooks.signal,
  };
  let completed = 0;
  const targets = {};
  function change(task, state) {
    task.state = state;
    if (!['pending', 'running'].includes(state)) {
      completed++;
    }
    hooks.onProgress?.({
      runId,
      taskId: task.id,
      target: requested.includes(task.id) ? task.id : null,
      state,
      completed,
      total: tasks.length,
    });
  }
  try {
    await fs.mkdir(ctx.deliver);
    for (const task of tasks) {
      change(task, 'pending');
    }
    for (const task of tasks) {
      const { id, deps } = task,
        start = Date.now();
      const error = checks.find((x) => x.target === id && x.status === 'error');
      const blocked = tasks.find((x) => deps.includes(x.id) && x.state !== 'succeeded');
      ctx.stage = id;
      await ws.setStage(id);
      if (ctx.signal?.aborted) {
        change(task, 'cancelled');
      } else if (error) {
        task.code = error.id;
        task.message = error.fix;
        change(task, 'failed');
      } else if (blocked) {
        task.code = 'DEPENDENCY_FAILED';
        task.blockedBy = blocked.id;
        change(task, 'skipped');
      } else {
        change(task, 'running');
        task.attempts++;
        try {
          task.metadata = await execute(ctx, id);
          change(task, 'succeeded');
        } catch (e) {
          task.stage = ctx.stage;
          task.code = ctx.signal?.aborted ? 'CANCELLED' : String(e.code ?? 'TASK_FAILED');
          task.message = String(e.message ?? e)
            .replaceAll(work, '.')
            .replaceAll(c.root, '.')
            .replaceAll(c.gameDir, 'game')
            .replace(
              /^.*(?:[A-Za-z]:[\\/]|\/(?:home|Users|tmp|opt|root|private|var)\/).*$/gm,
              '[local path omitted]',
            );
          if (requested.includes(id)) {
            await ws.discard('staging', id);
            if (shouldArchive(c, id)) {
              await ws.discard('staging', id + '.zip');
            }
          }
          change(task, ctx.signal?.aborted ? 'cancelled' : 'failed');
        }
      }
      if (['electron', 'android'].includes(id)) {
        // 暂时占用的文件留给工作区最终清理，已验证的目标仍可发布。
        try {
          await ws.discard('targets', id);
        } catch (error) {
          if (!['EPERM', 'EACCES', 'EBUSY'].includes(error.code)) {
            throw error;
          }
        }
      }
      task.durationMs = Date.now() - start;
      if (requested.includes(id)) {
        targets[id] = {
          state: task.state,
          code: task.code,
          blockedBy: task.blockedBy,
          artifacts: artifactsFor(task, c),
        };
      }
    }
    await ws.setStage('report');
    const result = await report(ctx, targets);
    if (result.status !== 'succeeded') {
      const failures = tasks
        .filter((task) => task.state !== 'succeeded')
        .map(({ id, state, stage, code, blockedBy, message }) => ({
          id,
          state,
          stage,
          code,
          blockedBy,
          message: message?.slice(-4096),
        }));
      await json(join(ws.paths.diagnostics, 'failures.json'), { runId, failures });
      await renameOutput(ws.paths.diagnostics, join(ctx.deliver, 'diagnostics'));
    }
    await ws.setStage('publish');
    const output = await publish(ctx);
    return { ...result, output };
  } catch (e) {
    fail('PUBLISH_FAILED', runId + ' ' + e.message, 1);
  } finally {
    await ws.cleanup();
  }
}
