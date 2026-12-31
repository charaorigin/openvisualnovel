import { createEngine } from '@charaorigin/openvn-engine';
import { createBrowserResources, indexedStorage, indexedPackCache } from '@charaorigin/openvn-engine/browser';

window.openGame = async function openGame({ quotaFailure = false, cancelUnpack = false } = {}) {
  await window.engine?.dispose();
  const cache = indexedPackCache();
  if (quotaFailure) {
    cache.write = async () => {
      throw new DOMException('No space', 'QuotaExceededError');
    };
  }
  const source = createBrowserResources({
    manifestUrl: '/manifest.json',
    gameId: 'harbor',
    cache,
    concurrency: 1,
    retries: 0,
  });
  const engine = createEngine({ source, storage: indexedStorage() });
  window.engine = engine;
  const phases = [];
  engine.bootState.subscribe(() => {
    const { phase, packId, completed } = engine.bootState.getSnapshot();
    phases.push(phase);
    if (cancelUnpack && phase === 'unpack' && packId === 'story' && completed > 0) {
      cancelUnpack = false;
      engine.bootState.cancel();
    }
  });
  try {
    await engine.boot();
  } catch (error) {
    if (engine.bootState.getSnapshot().phase !== 'error') {
      throw error;
    }
  }
  return {
    ...engine.bootState.getSnapshot(),
    phases,
    mounted: engine.resources !== null,
    gamePhase: engine.getSnapshot().phase,
  };
};

window.activeRelease = async function activeRelease() {
  const pointerStore = indexedStorage('openvn-resource-v1', 'active');
  const record = await pointerStore.getItem('harbor');
  return record?.release;
};

window.removeCachedFile = async function removeCachedFile() {
  const packs = indexedStorage('openvn-resource-v1', 'packs');
  const key = (await packs.keys()).find((id) => id.includes('info.json'));
  const entry = await packs.getItem(key);
  entry.files.pop();
  await packs.setItem(key, entry);
};
