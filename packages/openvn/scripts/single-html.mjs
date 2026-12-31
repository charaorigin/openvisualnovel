import fs from 'node:fs/promises';
import { join } from 'node:path';

export function validatePlayer(html) {
  const markup = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1</script>');
  if (
    /<script\b[^>]*\bsrc\s*=|<(?:img|source|iframe|base)\b|<link\b(?![^>]*href="data:)/i.test(
      markup,
    )
  ) {
    throw Error('External dependency in player HTML');
  }
  if (/@import\b|url\(\s*['"]?(?!data:|#)[a-z./]/i.test(markup)) {
    throw Error('External CSS resource');
  }
  if (!/<script type="module">/.test(markup) || !/<style>/.test(markup)) {
    throw Error('Incomplete player');
  }
}

export async function writePlayer(result, output) {
  const chunks = result.output.filter((item) => item.type === 'chunk');
  const [entry] = chunks;
  if (chunks.length !== 1 || entry.imports.length || entry.dynamicImports.length) {
    throw Error('Unexpected module dependency in single HTML');
  }
  const assets = result.output.filter((item) => item.type === 'asset');
  const page = assets.find((item) => item.fileName === 'index.html');
  const style = assets.find((item) => item.fileName.endsWith('.css'));
  if (!page || !style || assets.length !== 2) {
    throw Error('Unexpected player assets');
  }
  const script = entry.code.replace(/<\/script/gi, '<\\/script');
  const css = String(style.source).replace(/<\/style/gi, '<\\/style');
  const html = String(page.source)
    .replace('<script src="./openvn-host.js"></script>', '')
    .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
    .replace(
      /<script type="module"[^>]*src="[^"]+"><\/script>/,
      () => '<script type="module">' + script + '</script>',
    );
  validatePlayer(html);
  await fs.mkdir(output, { recursive: true });
  await fs.writeFile(join(output, 'index.html'), html);
}
