import { useSyncExternalStore } from 'react';
import { useEngine } from './useEngine.js';

export function useGameSnapshot() {
  const store = useEngine();
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}
