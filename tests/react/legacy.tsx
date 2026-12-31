import type { ScreenRegistry } from '@charaorigin/openvn-react';
import {
  installGlobalUiSdk,
  loadLegacyScreen,
  mapChoiceProps,
} from '@charaorigin/openvn-react/legacy';

type LegacyChoice = ReturnType<typeof mapChoiceProps>;

declare global {
  interface Window {
    loadChoices(version: string): Promise<boolean>;
    savedSelection?: LegacyChoice['onSelect'];
  }
}

function LegacyChoices({ options, onSelect }: LegacyChoice) {
  const sdk = installGlobalUiSdk();
  const { rootProps } = sdk.useScreenParts('choose', [], '');
  return (
    <section {...rootProps}>
      {options.map((option) => (
        <button
          type="button"
          key={option.id}
          className="external-option"
          disabled={option.disabled}
          onClick={() => {
            window.savedSelection = onSelect;
            onSelect(option.id);
          }}
        >
          外部选择 · {option.text}
        </button>
      ))}
    </section>
  );
}

function BrokenChoices(): never {
  throw new Error('Failed to render the replacement choices');
}

export function installChoices(registry: ScreenRegistry) {
  installGlobalUiSdk();
  window.loadChoices = (version) => {
    const product =
      version === 'api' ? { uiApiVersion: 1 } : { 'openvn-version': '1.0.0' };
    return loadLegacyScreen(
      registry,
      { ...product, screens: { choose: 'external' } },
      'choose',
      {
        async module() {
          if (version === 'missing') {
            throw new Error('Missing choices');
          }
          if (version === 'broken') {
            return { Screen: BrokenChoices };
          }
          return { Screen: LegacyChoices };
        },
        async style() {
          return '.external-option { color: rgb(12, 81, 76); }';
        },
        mapProps: mapChoiceProps,
      },
    );
  };
}
