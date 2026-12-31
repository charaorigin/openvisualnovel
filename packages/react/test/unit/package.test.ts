import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { it, expect } from 'vitest';

it('keeps every other workspace out of dependencies, compiled modules and declarations', () => {
  const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
  const dependencies = {
    ...manifest.dependencies,
    ...manifest.peerDependencies,
    ...manifest.devDependencies,
  };
  expect(Object.keys(dependencies).filter((name) => name.startsWith('@charaorigin/'))).toEqual(
    [],
  );

  for (const path of readdirSync('dist', { recursive: true, encoding: 'utf8' })) {
    if (path.endsWith('.js') || path.endsWith('.d.ts')) {
      const content = readFileSync(join('dist', path), 'utf8');
      expect(content).not.toMatch(/@charaorigin\/|@\/|node_modules\/|packages\//);
    }
  }
});

it('uses the host React and loads styles through the package export', () => {
  const require = createRequire(import.meta.url);
  const css = readFileSync(require.resolve('@charaorigin/openvn-react/styles.css'), 'utf8');
  expect(css).toContain('--ovn-accent');
  const reactDom = createRequire(require.resolve('react-dom'));
  expect(reactDom.resolve('react')).toBe(require.resolve('react'));
});
