import { useBootState } from '../hooks/useBootState.js';
import { useEngine } from '../hooks/useEngine.js';
import { useLabels } from '../hooks/useLabels.js';

export function Loading() {
  const { bootState } = useEngine();
  const state = useBootState();
  const label = useLabels();
  if (state.phase === 'ready') {
    return null;
  }

  const stopped = state.phase === 'error' || state.phase === 'cancelled';
  const canRetry = state.phase === 'cancelled' || state.error?.retryable;
  const determinate = state.total !== undefined && state.total > 0;
  const amount = determinate ? state.completed + ' / ' + state.total : state.completed;

  async function retry() {
    try {
      await bootState.retry();
    } catch {
      // The controller publishes the failed phase and retryability before rejecting.
    }
  }

  return (
    <section role="status" className="ovn-loading">
      <p>{label(state.phase)}</p>
      {state.error && (
        <p role="alert">
          {label(state.error.at)} · {state.error.message}
        </p>
      )}
      {!stopped && (
        <div>
          <progress
            aria-label={label(state.phase)}
            max={state.total}
            value={determinate ? state.completed : undefined}
          />
          {state.unit && (
            <span>
              {' '}
              {amount} {state.unit}
            </span>
          )}
        </div>
      )}
      {canRetry && (
        <button type="button" onClick={retry}>
          {label('retry')}
        </button>
      )}
      {!stopped && state.phase !== 'idle' && (
        <button type="button" onClick={bootState.cancel}>
          {label('cancel')}
        </button>
      )}
    </section>
  );
}
