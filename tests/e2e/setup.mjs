import fs from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { build } from '../../packages/builder/src/index.mjs';
import { certificate } from '../../packages/builder/test/e2e/site.mjs';

export default async function setup() {
  if (process.env.OPENVN_SITE && process.env.OPENVN_CERT) {
    return;
  }

  const temp = await fs.mkdtemp(join(tmpdir(), 'OpenVN Player '));
  const cleanup = () => fs.rm(temp, { recursive: true, force: true, maxRetries: 5 });
  try {
    const config = join(temp, 'openvn.build.json');
    const engineDir = resolve('packages/openvn');
    await fs.writeFile(
      config,
      JSON.stringify({
        engineDir,
        gameDir: join(engineDir, 'public/game'),
        outputDir: join(temp, 'out'),
        targets: ['web', 'single-html'],
        web: { archive: false },
        singleHtml: {
          manifestUrl: 'https://127.0.0.1:42819/content/manifest.json',
        },
      }),
    );

    await certificate(temp);
    const result = await build({ config });
    if (result.exitCode || !result.output) {
      throw Error(JSON.stringify(result.tasks));
    }

    process.env.OPENVN_SITE = result.output;
    process.env.OPENVN_CERT = temp;
    return cleanup;
  } catch (error) {
    await cleanup();
    throw error;
  }
}
