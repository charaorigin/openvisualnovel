import type { PresentationOptions } from '../ports/stage.js';
import type { Lifecycle, Cancel } from '../session/lifecycle.js';
import type { Intent } from '../runtime/commands.js';
import { dialogDuration } from './dialog.js';

const mediaCommands = new Set(['bgm', 'playEffect', 'playVideo']);
const heldCommands = new Set(['bgm', 'playEffect', 'pixiPerform']);

interface Pending {
  finish: (cancelled: boolean) => void;
  locked: boolean;
}

export class Performs {
  private readonly pending = new Set<Pending>();
  private readonly held = new Map<string, Cancel>();
  private resume = false;
  private resumeTimer?: Cancel;
  private collecting = false;

  constructor(
    private readonly life: Lifecycle,
    private readonly drivers: PresentationOptions,
    private readonly onComplete: (resume: boolean) => void,
  ) {
    life.onDispose(() => this.cancel());
    life.onDispose(() => drivers.media?.dispose?.());
    life.onDispose(() => drivers.stage?.dispose?.());
  }

  get active() {
    return this.pending.size > 0;
  }

  private duration(intent: Intent) {
    if (intent.command === 'wait') {
      return Math.max(0, Number(intent.content));
    }
    if (intent.command === 'say') {
      return dialogDuration(intent.content, this.drivers.textDelay ?? 0);
    }
    return Math.max(0, Number(intent.args.duration ?? 0));
  }

  // Register before calling the driver. A cached media item may finish synchronously.
  private startOne(intent: Intent) {
    const { command, args } = intent;
    const duration = this.duration(intent);
    const isMedia = mediaCommands.has(command);
    const held = heldCommands.has(command);
    const key = command + ':' + String(args.id ?? '');
    const timed = duration > 0 && Number.isFinite(duration);
    const waitForDriver = command === 'playVideo' && !!this.drivers.media;
    const shouldResume = command === 'wait' || args.notend || args.continue || waitForDriver;
    if (shouldResume && !args.next) {
      this.resume = true;
    }

    let done = false;
    let stopTimer: Cancel | undefined;
    let stopDriver: Cancel | void;

    const pending: Pending = {
      locked: Boolean(args.nobreak || (command === 'playVideo' && args.skipOff)),
      finish: (cancelled) => {
        if (done) {
          return;
        }
        done = true;
        this.pending.delete(pending);
        stopTimer?.();
        stopDriver?.();
        if (held) {
          this.held.delete(key);
        }
        if (cancelled || this.life.disposed) {
          return;
        }
        if (command === 'say') {
          this.drivers.stage?.settleText?.();
        }
        this.completeBatch();
      },
    };

    if (held) {
      this.held.get(key)?.();
      this.held.set(key, () => pending.finish(true));
    } else {
      this.pending.add(pending);
    }

    const complete = () => pending.finish(false);
    this.drivers.onIntent?.(intent);
    if (isMedia) {
      stopDriver = this.drivers.media?.play(intent, complete);
    } else {
      stopDriver = this.drivers.stage?.start?.(intent, complete);
    }
    if (done) {
      stopDriver?.();
      return;
    }
    if (held) {
      return;
    }
    if (timed) {
      stopTimer = this.life.after(complete, duration);
    } else if (!waitForDriver) {
      complete();
    }
  }

  private completeBatch() {
    if (this.active || this.collecting) {
      return;
    }
    const resume = this.resume;
    this.resume = false;
    this.onComplete(resume);
  }

  start(intents: readonly Intent[]) {
    // A click can start the next batch before a zero-duration wait fires.
    this.resumeTimer?.();
    this.resumeTimer = undefined;
    this.resume = false;
    this.collecting = true;
    try {
      for (const intent of intents) {
        if (this.life.disposed) {
          return;
        }
        this.startOne(intent);
        if (intent.command === 'say' && intent.args.vocal) {
          this.startOne({
            command: 'playEffect',
            content: String(intent.args.vocal),
            args: { id: 'voice' },
          });
        }
      }
    } finally {
      this.collecting = false;
    }
  }

  afterCommit() {
    if (this.resume && !this.active) {
      // A zero-duration wait must resume after this commit exits the interpreter.
      this.resumeTimer = this.life.after(() => this.completeBatch(), 0);
    }
  }

  settle() {
    if ([...this.pending].some((item) => item.locked)) {
      return;
    }
    for (const item of [...this.pending]) {
      item.finish(false);
    }
  }

  cancel(includeHeld = true) {
    this.resumeTimer?.();
    this.resumeTimer = undefined;
    this.resume = false;
    for (const item of [...this.pending]) {
      item.finish(true);
    }
    if (includeHeld) {
      for (const stop of this.held.values()) {
        stop();
      }
      this.held.clear();
    }
  }
}
