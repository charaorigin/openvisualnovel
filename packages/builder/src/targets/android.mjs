import fs from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { install, run } from '../tools/process.mjs';
import { hash, json, read } from '../tools/hash.mjs';
import { fail, safeChild } from '../config/paths.mjs';
import { sdk, javaCommand, checkWrapper } from '../config/doctor.mjs';
import { web } from './web.mjs';

export async function prepareAndroid(ctx, host) {
  const { product } = ctx.c;
  if (!checkWrapper(host)) {
    fail('WRAPPER', 'Gradle Wrapper 校验失败', 1);
  }
  await web(ctx, join(host, 'www'), 'android');
  await json(join(host, 'capacitor.config.json'), {
    appId: product.id,
    appName: product.name,
    webDir: 'www',
    server: { hostname: 'localhost', androidScheme: 'https' },
  });

  // Java namespace 和清单中的 Activity 始终配对，安装标识由 applicationId 单独设置。
  const label = product.name
    .replaceAll('&', '&amp;')
    .replaceAll("'", "\\'")
    .replaceAll('@', '\\@')
    .replaceAll('?', '\\?');
  const strings = join(host, 'android/app/src/main/res/values/strings.xml');
  await fs.writeFile(
    strings,
    [
      '<resources>',
      '  <string name="app_name" formatted="false">' + label + '</string>',
      '  <string name="title_activity_main" formatted="false">' + label + '</string>',
      '  <string name="package_name">' + product.id + '</string>',
      '  <string name="custom_url_scheme">' + product.id + '</string>',
      '</resources>',
      '',
    ].join('\n')
  );
  return host;
}

async function assemble(ctx, host) {
  const { product, android } = ctx.c;
  const release = android.variant === 'release';
  const environment = {};
  if (release) {
    environment.OPENVN_KEYSTORE = resolve(process.env.OPENVN_KEYSTORE);
    environment.OPENVN_ALIAS = process.env.OPENVN_ALIAS;
    environment.OPENVN_STORE_PASSWORD = process.env.OPENVN_STORE_PASSWORD;
    environment.OPENVN_KEY_PASSWORD = process.env.OPENVN_KEY_PASSWORD;
  }

  // 直接运行 Wrapper 的 Java 入口，Windows 下也无需通过 shell 传递路径和参数。
  const args = [
    '-classpath',
    'gradle/wrapper/gradle-wrapper.jar',
    'org.gradle.wrapper.GradleWrapperMain',
    release ? ':app:assembleRelease' : ':app:assembleDebug',
    '--no-daemon',
    '--max-workers=2',
    '-PopenvnId=' + product.id,
    '-PopenvnCode=' + android.versionCode,
    '-PopenvnVersion=' + product.version,
  ];
  await run(join(host, 'android'), javaCommand, args, ctx.signal, environment, 1800000);
}

export async function outputApk(host, config) {
  const { android, product } = config;
  const directory = join(host, 'android/app/build/outputs/apk', android.variant);
  const metadata = await read(join(directory, 'output-metadata.json'));
  const [entry] = metadata.elements;
  if (
    metadata.applicationId !== product.id ||
    metadata.variantName !== android.variant ||
    metadata.elements.length !== 1 ||
    entry.versionCode !== android.versionCode ||
    entry.versionName !== product.version ||
    !/^[\w.-]+\.apk$/.test(entry.outputFile)
  ) {
    fail('ANDROID_OUTPUT', 'APK 输出元数据与本次构建不一致', 1);
  }
  return safeChild(directory, entry.outputFile);
}

export function verifyIdentity(config, badging, certificates, expected) {
  const { product, android } = config;
  const release = android.variant === 'release';
  const header = badging.split('\n')[0];
  const debuggable = /^application-debuggable\b/m.test(badging);
  if (
    !header.startsWith("package: name='" + product.id + "' ") ||
    !header.includes("versionCode='" + android.versionCode + "'") ||
    !header.includes("versionName='" + product.version + "'") ||
    !badging.includes("targetSdkVersion:'35'") ||
    debuggable === release
  ) {
    fail('APK_IDENTITY', 'APK 包名、版本、目标 API 或调试标记不符', 1);
  }
  const fingerprint = certificates
    .match(/^Signer #1 certificate SHA-256 digest: ([a-f0-9]{64})\r?$/im)?.[1]
    .toLowerCase();
  if (!fingerprint || /^Signer #2 certificate/m.test(certificates)) {
    fail('APK_SIGNATURE', '未找到唯一签名证书', 1);
  }
  if (
    release &&
    (fingerprint !== expected?.toLowerCase() || /CN=Android Debug/i.test(certificates))
  ) {
    fail('CERTIFICATE_MISMATCH', '发行证书不匹配或使用了调试证书', 1);
  }
  return fingerprint;
}

export async function android(ctx, dest, host) {
  const { c, signal } = ctx;
  await prepareAndroid(ctx, host);
  ctx.stage = 'android-install';
  await install(host, signal);
  ctx.stage = 'android-sync';
  await run(
    host,
    process.execPath,
    ['node_modules/@capacitor/cli/bin/capacitor', 'sync', 'android'],
    signal
  );
  ctx.stage = 'android-gradle';
  await assemble(ctx, host);

  ctx.stage = 'android-verify';
  const apk = await outputApk(host, c);
  const digest = await hash(apk);
  const tools = join(sdk, 'build-tools/35.0.0');
  const signer = join(tools, 'lib/apksigner.jar');
  const certificates = await run(
    host,
    javaCommand,
    ['-jar', signer, 'verify', '--verbose', '--print-certs', apk],
    signal
  );
  const aapt = join(tools, process.platform === 'win32' ? 'aapt.exe' : 'aapt');
  const badging = await run(host, aapt, ['dump', 'badging', apk], signal);
  const certificate = verifyIdentity(c, badging, certificates, process.env.OPENVN_CERT_SHA256);

  const name = [c.product.id, c.product.version, c.android.variant].join('-') + '.apk';
  await fs.mkdir(dest, { recursive: true });
  const output = join(dest, name);
  await fs.copyFile(apk, output);
  if ((await hash(output)) !== digest) {
    fail('APK_CHANGED', '校验期间 APK 发生变化', 1);
  }
  return {
    artifacts: ['android/' + name],
    packageId: c.product.id,
    version: c.product.version,
    versionCode: c.android.versionCode,
    variant: c.android.variant,
    targetApi: 35,
    certificate,
    digest,
    webDigest: ctx.base.digest,
  };
}
