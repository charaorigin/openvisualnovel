import { existsSync } from 'node:fs';
import { chromium, defineConfig } from '@playwright/test';

const port = Number(process.env.OPENVN_TEST_PORT ?? 42719);
const baseURL = 'http://127.0.0.1:' + port;

export default defineConfig({
  testDir: './test/browser',
  use: {
    baseURL,
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
    channel: existsSync(chromium.executablePath()) ? undefined : 'chrome',
  },
  webServer: {
    command: 'npm run host -- --port ' + port,
    url: baseURL + '/test/fixtures/host/',
    reuseExistingServer: false,
  },
});
