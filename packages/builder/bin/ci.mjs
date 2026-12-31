import fs from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { load } from '../src/config/load.mjs';
import { checks } from '../src/config/doctor.mjs';
import { plan } from '../src/pipeline/plan.mjs';
import { run } from '../src/pipeline/run.mjs';
import { verifyReport } from '../src/pipeline/report.mjs';
import { describeTransfer, restoreBase } from '../src/pipeline/transfer.mjs';
import { digest, hash, json, read, walk } from '../src/tools/hash.mjs';
import { verify } from '../src/tools/archive.mjs';

const [job, ...jobs] = process.argv.slice(2);
const commit = process.env.GITHUB_SHA;

async function buildJob() {
  const source = job === 'source-web';
  let target = 'project,web';
  if (!source) {
    target = job === 'desktop' ? 'electron' : 'android';
  }
  const variant = job.startsWith('android-') ? job.slice(8) : undefined;
  // CI 将 web.zip 作为原生宿主的共享基础包。
  const c = load({ target, variant, staticJs: false });
  const requested = c.targets;
  const list = checks(c, requested);
  if (list.some((item) => item.status === 'error' && item.target === 'shared')) {
    throw Error('Workspace checks failed');
  }

  const handlers = {};
  if (!source) {
    handlers['web-base'] = (ctx) =>
      restoreBase(ctx, resolve('incoming'), commit, process.env.BASE_DIGEST);
  }
  const result = await run(
    { c, requested, checks: list, tasks: plan(requested) },
    {
      onProgress(event) {
        console.log(event.taskId, event.state);
      },
    },
    handlers
  );

  const output = result.output;
  await fs.appendFile(process.env.GITHUB_OUTPUT, 'directory=' + output + '\n');
  if (result.exitCode) {
    console.error(result.tasks.filter((task) => task.state === 'failed'));
    process.exitCode = result.exitCode;
    return;
  }
  if (source) {
    const transfer = await describeTransfer(c, commit, result.webDigest, join(output, 'web.zip'));
    await json(join(output, 'transfer.json'), transfer);
    await fs.appendFile(
      process.env.GITHUB_OUTPUT,
      'digest=' + digest(JSON.stringify(transfer)) + '\n'
    );
  }
}

async function checkDelivery(directory) {
  const report = await read(join(directory, 'build-report.json'));
  verifyReport(report);
  const sums = report.files.map((file) => file.sha256 + '  ' + file.path + '\n').join('');
  if (
    digest(sums) !== report.checksumsDigest ||
    (await hash(join(directory, 'checksums.sha256'))) !== report.checksumsDigest
  ) {
    throw Error('Checksum list mismatch');
  }
  const pending = new Map(report.files.map((file) => [file.path, file]));
  // 源码和网站仅传 ZIP，逐项核对压缩包内的目录文件。
  for (const id of ['project', 'web']) {
    if (!pending.has(id + '.zip')) continue;
    const files = report.files.filter((file) => file.path.startsWith(id + '/'));
    await verify(
      join(directory, id + '.zip'),
      files.map((file) => ({
        ...file,
        path: file.path.slice(id.length + 1),
      }))
    );
    for (const file of files) pending.delete(file.path);
  }
  for (const name of await walk(directory)) {
    if (report.status !== 'succeeded' && name === 'diagnostics/failures.json') continue;
    if (['checksums.sha256', 'build-report.json', 'transfer.json'].includes(name)) continue;
    if ((await hash(join(directory, name))) !== pending.get(name)?.sha256) {
      throw Error('Artifact mismatch: ' + name);
    }
    pending.delete(name);
  }
  if (pending.size) throw Error('Incomplete delivery');
  return report;
}

async function collect() {
  const results = JSON.parse(process.env.RESULTS || '{}');
  const reports = {};
  const failures = {};
  for (const name of jobs) {
    try {
      const report = await checkDelivery(join('incoming', 'builder-' + name));
      if (name !== 'source-web' && report.webDigest !== reports['source-web']?.webDigest) {
        throw Error('Web digest mismatch');
      }
      reports[name] = report;
      if (report.status !== 'succeeded') failures[name] = report.status;
    } catch (error) {
      failures[name] = error.message;
    }
  }
  for (const [name, jobResult] of Object.entries(results)) {
    if (jobResult.result === 'failure' || jobResult.result === 'cancelled') {
      failures[name] ??= jobResult.result;
    }
  }
  await json('summary.json', { commit, results, reports, failures });
  if (Object.keys(failures).length) {
    console.error(failures);
    process.exitCode = 1;
  }
}

if (job === 'collect') {
  await collect();
} else {
  await buildJob();
}
