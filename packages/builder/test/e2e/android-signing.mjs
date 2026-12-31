import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { randomBytes } from 'node:crypto';
import { checks, javaCommand, sdk } from '../../src/config/doctor.mjs';
import { load } from '../../src/config/load.mjs';
import { digest, read } from '../../src/tools/hash.mjs';
import { run as command } from '../../src/tools/process.mjs';
import { run } from '../../src/pipeline/run.mjs';
import { plan } from '../../src/pipeline/plan.mjs';
import { restoreBase } from '../../src/pipeline/transfer.mjs';

const input = resolve(process.argv[2]);
const descriptor = await read(join(input, 'transfer.json'));
const temporary = await fs.mkdtemp(join(tmpdir(), 'OpenVN signing '));
const c = load({ target: 'android', variant: 'release', outputDir: join(temporary, 'out') });
const requested = c.targets;

// 只在本测试进程内使用一次性身份，绝不读写作者的发行密钥。
const password = randomBytes(24).toString('hex');
const key = join(temporary, 'test.p12');
const alias = 'openvn-test';
const keytool = process.env.JAVA_HOME ? join(process.env.JAVA_HOME, 'bin/keytool') : 'keytool';
const environment = { OPENVN_STORE_PASSWORD: password };
const options = ['-keystore', key, '-alias', alias, '-storepass:env', 'OPENVN_STORE_PASSWORD'];
try {
  await command(
    temporary,
    keytool,
    [
      '-genkeypair',
      '-keyalg',
      'RSA',
      '-validity',
      '2',
      '-dname',
      'CN=OpenVN Temporary Test',
      ...options,
    ],
    undefined,
    environment
  );
  const certificate = await command(
    temporary,
    keytool,
    ['-exportcert', '-rfc', ...options],
    undefined,
    environment
  );
  const body = certificate
    .split('-----BEGIN CERTIFICATE-----')[1]
    .split('-----END CERTIFICATE-----')[0];
  const fingerprint = digest(Buffer.from(body, 'base64'));
  Object.assign(process.env, {
    OPENVN_STORE_PASSWORD: password,
    OPENVN_KEY_PASSWORD: password,
    OPENVN_KEYSTORE: key,
    OPENVN_ALIAS: alias,
    OPENVN_PREVIOUS_CODE: '0',
    OPENVN_CERT_SHA256: fingerprint,
  });

  const list = checks(c, requested);
  assert.deepEqual(
    list.filter((item) => item.status === 'error'),
    []
  );
  const result = await run(
    { c, requested, tasks: plan(requested), checks: list },
    {},
    {
      'web-base': (ctx) =>
        restoreBase(ctx, input, descriptor.commit, digest(JSON.stringify(descriptor))),
    }
  );
  const task = result.tasks.find((item) => item.id === 'android');
  assert.equal(result.status, 'succeeded', JSON.stringify(result.tasks));
  assert.equal(task.metadata.certificate, fingerprint);
  assert.equal(result.files.length, 1);
  assert.ok(!JSON.stringify(result).includes(password));
  const apk = join(result.output, result.files[0].path);
  await fs.truncate(apk, 1024);
  const signer = join(sdk, 'build-tools/35.0.0/lib/apksigner.jar');
  await assert.rejects(command(temporary, javaCommand, ['-jar', signer, 'verify', apk]), {
    code: 'PROCESS_FAILED',
  });
  console.log('Temporary release signature and damaged APK checks passed');
} finally {
  await fs.rm(temporary, { recursive: true, force: true, maxRetries: 4 });
}
