import { useRef, useState } from 'react';
import type { InputRequest } from '../session.js';
import { useGameSnapshot } from '../hooks/useGameSnapshot.js';
import { useBootState } from '../hooks/useBootState.js';
import { useEngine } from '../hooks/useEngine.js';
import { useLabels } from '../hooks/useLabels.js';
import { FocusScope } from './FocusScope.js';

function InputForm({ request }: { request: InputRequest }) {
  const engine = useEngine();
  const composing = useRef(false);
  const [invalid, setInvalid] = useState(false);
  const label = useLabels();

  return (
    <FocusScope>
      <form
        className="ovn-dialog"
        onSubmit={(event) => {
          event.preventDefault();
          if (composing.current) {
            return;
          }
          const value = new FormData(event.currentTarget).get('answer');
          setInvalid(!engine.submitInput(request.requestId, String(value)));
        }}
      >
        <label>
          {request.title}
          <input
            name="answer"
            defaultValue={request.defaultValue}
            aria-invalid={invalid}
            onCompositionStart={() => {
              composing.current = true;
            }}
            onCompositionEnd={() => {
              composing.current = false;
            }}
            onKeyDown={(event) => {
              if (
                event.key === 'Enter' &&
                (composing.current || event.nativeEvent.isComposing || event.keyCode === 229)
              ) {
                event.preventDefault();
              }
            }}
          />
        </label>
        {invalid && <p role="alert">{request.ruleText || label('invalid')}</p>}
        <button type="submit">{request.buttonText}</button>
      </form>
    </FocusScope>
  );
}

export function InputDialog() {
  const { input } = useGameSnapshot();
  const boot = useBootState();
  if (!input || boot.phase !== 'ready') {
    return null;
  }
  return <InputForm key={input.requestId} request={input} />;
}
