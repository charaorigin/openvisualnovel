import type { ChoiceProps } from '../../registry/contracts.js';

interface ListProps extends ChoiceProps {
  appearance: 'default' | 'dark' | 'cards';
}

function ChoiceList({ model, actions, appearance }: ListProps) {
  return (
    <div role="group" className={'ovn-choices ovn-' + appearance} aria-label={model.label}>
      {model.label && <h2>{model.label}</h2>}
      {model.options.map((option, index) => (
        <button
          key={option.id}
          type="button"
          disabled={option.disabled}
          onClick={(event) => {
            event.stopPropagation();
            actions.choose(model.requestId, option.id);
          }}
        >
          {appearance === 'cards' && (
            <small aria-hidden="true">{String(index + 1).padStart(2, '0')}</small>
          )}
          {option.text}
        </button>
      ))}
    </div>
  );
}

export function ChooseScreen(props: ChoiceProps) {
  return <ChoiceList {...props} appearance="default" />;
}

export function ChooseSleekDark(props: ChoiceProps) {
  return <ChoiceList {...props} appearance="dark" />;
}

export function CardChoices(props: ChoiceProps) {
  return <ChoiceList {...props} appearance="cards" />;
}
