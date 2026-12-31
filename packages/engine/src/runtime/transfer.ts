import type { Scene } from './commands.js';
import type { Lifecycle } from '../session/lifecycle.js';

export class SceneTransfer {
  private generation = 0;
  private current: Promise<void> = Promise.resolve();
  private repeat?: () => Promise<void>;
  busy = false;

  constructor(
    private readonly life: Lifecycle,
    private readonly read: (id: string) => Promise<Scene>,
    private readonly notify: (busy: boolean, error: string | null) => void,
  ) {}

  invalidate() {
    this.generation++;
    this.busy = false;
    this.repeat = undefined;
    this.current = Promise.resolve();
  }

  begin(path: string, commit: (scene: Scene) => void) {
    const load = async () => {
      const ticket = ++this.generation;
      const valid = () => !this.life.disposed && ticket === this.generation;
      this.busy = true;
      this.repeat = undefined;
      this.notify(true, null);
      let next: Scene;
      try {
        next = await this.read(path);
      } catch (error) {
        if (!valid()) {
          return;
        }
        this.busy = false;
        this.repeat = load;
        this.notify(false, String(error));
        return;
      }
      if (!valid()) {
        return;
      }
      this.busy = false;
      commit(next);
    };
    this.current = load();
  }

  async retry() {
    if (!this.repeat || this.life.disposed) {
      return;
    }
    this.current = this.repeat();
    await this.idle();
  }

  async idle() {
    // Committing a scene can immediately call another scene.
    let previous;
    do {
      previous = this.current;
      await previous;
    } while (previous !== this.current);
  }
}
