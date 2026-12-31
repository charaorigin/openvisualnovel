import { fileURLToPath } from 'node:url';

export const getRuntimeDir = () => fileURLToPath(new URL('../runtime/', import.meta.url));
export const getEngineManifestPath = () =>
  fileURLToPath(new URL('../runtime/openvn-engine.json', import.meta.url));
