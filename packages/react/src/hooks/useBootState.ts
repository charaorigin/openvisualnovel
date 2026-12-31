import { useSyncExternalStore } from 'react';
import { useEngine } from './useEngine.js';

export function useBootState() {
  const store = useEngine().bootState;
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}
