import { readFile, writeFile } from 'node:fs/promises';

const theme = await readFile('src/styles/theme.css', 'utf8');
const base = await readFile('src/styles/base.css', 'utf8');

const css = '@layer openvn {\n' + theme + '\n' + base + '\n}\n';
await writeFile('dist/styles.css', css);
