import type { Cancel, Lifecycle } from '../session/lifecycle.js';

export class Playback {
  private stopTimer?: Cancel;
  private mode: 'auto' | 'fast' | 'manual' = 'manual';

  constructor(
    private readonly life: Lifecycle,
    private readonly tick: () => void,
    private readonly delay: number,
  ) {}

  get fast() {
    return this.mode === 'fast';
  }

  get auto() {
    return this.mode === 'auto';
  }

  stop() {
    this.stopTimer?.();
    this.stopTimer = undefined;
    this.mode = 'manual';
  }

  set(mode: 'auto' | 'fast', enabled: boolean) {
    if ((this.mode === mode) === enabled) {
      return false;
    }
    this.stop();
    if (enabled) {
      this.mode = mode;
      this.stopTimer = this.life.every(this.tick, mode === 'fast' ? 45 : this.delay);
    }
    return true;
  }
}
