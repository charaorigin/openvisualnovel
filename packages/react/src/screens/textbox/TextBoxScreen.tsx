import { useEffect, useState } from 'react';
import type { TextboxProps } from '../../registry/contracts.js';
import { useLabels } from '../../hooks/useLabels.js';

function Reveal({ text, delay }: { text: string; delay: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const start = performance.now();
    setCount(0);
    const timer = setInterval(() => {
      setCount(Math.floor((performance.now() - start) / delay));
    }, Math.max(16, delay));
    return () => clearInterval(timer);
  }, [text, delay]);
  return <>{Array.from(text).slice(0, count).join('')}</>;
}

function TextBox({ model, actions, appearance }: TextboxProps & { appearance: string }) {
  const label = useLabels();
  return (
    <button
      className={'ovn-textbox ovn-' + appearance}
      type="button"
      disabled={model.blocked}
      onClick={(event) => {
        event.stopPropagation();
        actions.advance();
      }}
    >
      {model.speaker && <strong>{model.speaker}</strong>}
      {model.isRead && <small>{label('read')}</small>}
      <span>
        {model.segments.map((segment, index) => {
          const last = index === model.segments.length - 1;
          if (last && model.performing && model.textDelay > 0) {
            return <Reveal key={index} text={segment} delay={model.textDelay} />;
          }
          return <span key={index}>{segment}</span>;
        })}
      </span>
    </button>
  );
}

export function TextBoxScreen(props: TextboxProps) {
  return <TextBox {...props} appearance="default" />;
}

export function TextBoxClassic(props: TextboxProps) {
  return <TextBox {...props} appearance="classic" />;
}

export function TextBoxBlack(props: TextboxProps) {
  return <TextBox {...props} appearance="black" />;
}

export function TextBoxBare(props: TextboxProps) {
  return <TextBox {...props} appearance="bare" />;
}
