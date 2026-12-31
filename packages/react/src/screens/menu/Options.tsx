import { useState } from 'react';
import type { OptionsProps } from '../../registry/contracts.js';

export function OptionsSingleScroll({ model, actions }: OptionsProps) {
  return (
    <div className="ovn-list">
      {model.settings.map((setting) => {
        const value = Number(model.values[setting.key] ?? setting.initial);
        return (
          <label key={setting.key}>
            {setting.label}
            <input
              type="range"
              min={setting.min}
              max={setting.max}
              step={setting.step ?? 1}
              value={value}
              disabled={model.busy}
              onChange={(event) => actions.change(setting.key, event.target.valueAsNumber)}
            />
            <output>{value}</output>
          </label>
        );
      })}
    </div>
  );
}

export function OptionsTabbedClassic({ model, actions }: OptionsProps) {
  const [active, setActive] = useState(0);
  const settings = model.settings.slice(active, active + 1);
  return (
    <>
      <nav className="ovn-tabs">
        {model.settings.map((setting, index) => (
          <button
            type="button"
            key={setting.key}
            aria-pressed={active === index}
            onClick={() => setActive(index)}
          >
            {setting.label}
          </button>
        ))}
      </nav>
      <OptionsSingleScroll model={{ ...model, settings }} actions={actions} />
    </>
  );
}
