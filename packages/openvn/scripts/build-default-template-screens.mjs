import fs from 'node:fs/promises';
import { join } from 'node:path';
import { defaultPreset, optionalVariants } from '@charaorigin/openvn-react/screens';

// A generated entry delegates to the installed preset. Authors can wrap it or replace it.
// No second React runtime or icon library is embedded in the game files.
export async function generateScreens(output) {
  for (const preset of [defaultPreset, optionalVariants]) {
    for (const [screen, variants] of Object.entries(preset)) {
      for (const [variantId, component] of Object.entries(variants)) {
        if (typeof component !== 'function') {
          throw Error('Invalid component ' + screen + '/' + variantId);
        }
        const directory = join(output, screen, variantId);
        const metadata = {
          screen,
          variantId,
          name: component.name,
          version: '1.0.0',
          api: 'react',
          entry: 'index.js',
          style: 'style.scss',
          parts: [],
        };
        const key = JSON.stringify(screen + '/' + variantId);
        const entry = 'export default globalThis.__OPENVN_UI_SDK__.screens[' + key + '];\n';
        await fs.mkdir(directory, { recursive: true });
        await fs.writeFile(join(directory, metadata.entry), entry);
        await fs.writeFile(
          join(directory, metadata.style),
          '/* Styles supplied by the React preset. */\n',
        );
        await fs.writeFile(
          join(directory, 'openvn-screen.json'),
          JSON.stringify(metadata, null, 2) + '\n',
        );
      }
    }
  }
}
