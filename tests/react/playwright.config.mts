import { existsSync } from 'node:fs';
import { chromium, defineConfig } from '@playwright/test';

const port = Number(process.env.OPENVN_TEST_PORT ?? 42720);
const baseURL = 'http://127.0.0.1:' + port;

export default defineConfig({
  testDir: '.',
  testMatch: '**/*.spec.ts',
  outputDir: '../../test-results/react',
  use: {
    baseURL,
    channel: existsSync(chromium.executablePath()) ? undefined : 'chrome',
  },
  webServer: {
    command: 'vite --host 127.0.0.1 --strictPort --port ' + port,
    url: baseURL,
    reuseExistingServer: false,
  },
});
