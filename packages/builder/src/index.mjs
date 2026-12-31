import { load } from './config/load.mjs';
import { checks } from './config/doctor.mjs';
import { plan } from './pipeline/plan.mjs';
import { run } from './pipeline/run.mjs';

async function service(command, options = {}, hooks = {}) {
  const c = load(options);
  const requested = command === 'inspect' ? ['analysis'] : c.targets;
  const tasks = plan(requested, undefined, c.web);
  const list = checks(c, requested);
  const errors = list.filter((x) => x.status === 'error');
  const shared = errors.some((x) => x.target === 'shared');
  if (command === 'doctor' || options.dryRun || shared) {
    return { config: c, requested, tasks, checks: list, exitCode: shared ? 2 : errors.length ? 1 : 0 };
  }
  return run({ c, requested, tasks, checks: list }, hooks);
}

export const doctor = (options) => service('doctor', options);

export const inspect = (options, hooks) => service('inspect', options, hooks);

export const build = (options, hooks) => service('build', options, hooks);
