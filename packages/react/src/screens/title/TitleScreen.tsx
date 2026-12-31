import type { TitleProps } from '../../registry/contracts.js';
import { useLabels } from '../../hooks/useLabels.js';

function Title({ model, actions, appearance }: TitleProps & { appearance: string }) {
  const label = useLabels();

  return (
    <section className={'ovn-title ovn-' + appearance}>
      {model.title && <h1>{model.title}</h1>}
      <nav>
        <button type="button" onClick={actions.start}>
          {label('start')}
        </button>
        <button type="button" onClick={actions.resume} disabled={!model.canContinue}>
          {label('resume')}
        </button>
        {model.panels.map((panel) => (
          <button key={panel} type="button" onClick={() => actions.open(panel)}>
            {label(panel)}
          </button>
        ))}
      </nav>
    </section>
  );
}

export function TitleScreen(props: TitleProps) {
  return <Title {...props} appearance="default" />;
}

export function TitleClassic(props: TitleProps) {
  return <Title {...props} appearance="classic" />;
}

export function TitleEditorialRight(props: TitleProps) {
  return <Title {...props} appearance="editorial" />;
}
