import type { Intent, Stage } from '../runtime/commands.js';
import type { PresentationOptions } from '../ports/stage.js';
import type { Performs } from './performs.js';

export function present(
  options: PresentationOptions,
  performs: Performs,
  stage: Readonly<Stage>,
  intents: readonly Intent[],
  restoring = false,
) {
  options.stage?.commit(stage, restoring);
  performs.start(intents);
  options.stage?.applyEffects?.();
  performs.afterCommit();
}
