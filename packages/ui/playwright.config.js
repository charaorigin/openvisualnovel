import { existsSync } from 'node:fs';
import { chromium, defineConfig } from '@playwright/test';

const port = Number(process.env.OPENVN_TEST_PORT ?? 42729);
const baseURL = 'http://127.0.0.1:' + port;
export default defineConfig({
  testDir: './test/browser',
  workers: 2,
  use: {
    baseURL,
    channel: existsSync(chromium.executablePath()) ? undefined : 'chrome',
  },
  webServer: {
    // Serve the published ESM and CSS verbatim, with no development transforms.
    command: 'node test/serve.js ' + port,
    url: baseURL + '/test/fixtures/standalone.html',
  },
});
