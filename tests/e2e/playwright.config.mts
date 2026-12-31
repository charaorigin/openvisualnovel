import { existsSync } from 'node:fs';
import { chromium, defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  workers: 1,
  outputDir: '../../test-results/player',
  globalSetup: './setup.mjs',
  use: {
    ignoreHTTPSErrors: true,
    channel: existsSync(chromium.executablePath()) ? undefined : 'chrome',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
});
