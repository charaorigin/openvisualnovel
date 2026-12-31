import { digest, manifest, json } from '../tools/hash.mjs';
import { join } from 'node:path';
import fs from 'node:fs/promises';

import Ajv from 'ajv/dist/2020.js';
import schema from '../../schemas/report.schema.json' with { type: 'json' };

const validate = new Ajv().compile(schema);

export function verifyReport(result) {
  if (!validate(result)) {
    throw Error('Invalid report: ' + JSON.stringify(validate.errors));
  }
  const artifacts = [];
  for (const id of result.requested) {
    const target = result.targets[id];
    const task = result.tasks.find(item => item.id === id);
    if (!target || !task || target.state !== task.state ||
        (target.state === 'succeeded') !== (target.artifacts.length > 0)) {
      throw Error('Invalid target: ' + id);
    }
    for (const artifact of target.artifacts) {
      if (!artifact.startsWith(id + '/') && artifact !== id + '.zip') {
        throw Error('Invalid artifact: ' + artifact);
      }
      artifacts.push(artifact);
    }
  }
  const remaining = new Set(artifacts);
  for (const file of result.files) {
    const owner = artifacts.find((item) => {
      if (item.endsWith('/')) {
        return file.path.startsWith(item);
      }
      return file.path === item;
    });
    if (!owner || file.path.split('/').includes('..') || file.path.includes('\\')) {
      throw Error('Unexpected file: ' + file.path);
    }
    remaining.delete(owner);
  }
  if (remaining.size) {
    throw Error('Missing artifacts: ' + [...remaining].join(', '));
  }
}

function deliveryStatus(targets, cancelled) {
  if (cancelled) {
    return { status: 'cancelled', exitCode: 130 };
  }
  const requested = Object.values(targets);
  const succeeded = requested.filter(target => target.state === 'succeeded');
  if (succeeded.length === requested.length) {
    return { status: 'succeeded', exitCode: 0 };
  }
  if (succeeded.length > 0) {
    return { status: 'partial', exitCode: 1 };
  }
  return { status: 'failed', exitCode: 1 };
}

export async function report(ctx, targets) {
  const { runId, created, requested, tasks, deliver, c, input, index, base, signal, checks } = ctx;
  const files = (await manifest(deliver)).files;
  const sums = files.map((f) => f.sha256 + '  ' + f.path + '\n').join('');
  await fs.writeFile(join(deliver, 'checksums.sha256'), sums);
  const result = {
    schemaVersion: 1,
    runId,
    created,
    finished: new Date().toISOString(),
    requested,
    ...deliveryStatus(targets, signal?.aborted),
    product: c.product,
    tools: checks.filter((x) => x.id !== 'ACCESS'),
    inputDigest: input?.digest,
    webDigest: ctx.webDigest ?? base?.digest,
    analysis: index,
    screens: ctx.screens,
    tasks,
    targets,
    files,
    checksumsDigest: digest(sums),
  };
  verifyReport(result);
  await json(join(deliver, 'build-report.json'), result);
  return result;
}
