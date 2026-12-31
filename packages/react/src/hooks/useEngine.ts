import { useGameContext } from '../provider/context.js';

export function useEngine() {
  return useGameContext().engine;
}
