import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../../src/config/load.mjs';
import { checks } from '../../src/config/doctor.mjs';
import { verifyIdentity } from '../../src/targets/android.mjs';

const config = load({ target: 'android', variant: 'release' });
const cert = 'a'.repeat(64);
const signer = 'Signer #1 certificate SHA-256 digest: ' + cert;
const badging =
  "package: name='com.example.openvndemo' versionCode='1' versionName='1.0.0'\ntargetSdkVersion:'35'";

test('发行包校验独立证书指纹、版本和调试标志', () => {
  assert.equal(verifyIdentity(config, badging, signer, cert), cert);
  assert.throws(() => verifyIdentity(config, badging, signer, 'b'.repeat(64)), {
    code: 'CERTIFICATE_MISMATCH',
  });
  assert.throws(() => verifyIdentity(config, badging, signer + '\nCN=Android Debug', cert), {
    code: 'CERTIFICATE_MISMATCH',
  });
  assert.throws(() => verifyIdentity(config, badging + '\napplication-debuggable', signer, cert), {
    code: 'APK_IDENTITY',
  });
  assert.throws(() => verifyIdentity(config, badging.replace('1.0.0', '1.2.3'), signer, cert), {
    code: 'APK_IDENTITY',
  });
  assert.throws(() => verifyIdentity(config, badging, 'invalid signature', cert), {
    code: 'APK_SIGNATURE',
  });
});

test('doctor 拒绝缺失签名、重复版本码且不记录口令', () => {
  process.env.OPENVN_PREVIOUS_CODE = '1';
  process.env.OPENVN_KEY_PASSWORD = 'fake-private-test-value';
  delete process.env.OPENVN_KEYSTORE;
  const list = checks(config, ['android']);
  const rejected = list.filter((item) => item.id === 'SIGNING_INPUT' && item.status === 'error');
  assert.ok(rejected.some((item) => item.actual === 'PREVIOUS_CODE'));
  assert.ok(rejected.some((item) => item.actual === 'KEYSTORE'));
  assert.ok(!JSON.stringify(list).includes(process.env.OPENVN_KEY_PASSWORD));
});
