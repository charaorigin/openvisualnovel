import { useEffect, useRef, useState } from 'react';
import { useLabels } from '../../hooks/useLabels.js';
import type { MenuProps, DialogProps, ControlsProps } from '../../registry/contracts.js';

export function BottomControlPanelScreen({ model, actions }: ControlsProps) {
  const label = useLabels();
  const [expanded, setExpanded] = useState(false);
  const tools = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!expanded) return;
    function outside(event: Event) {
      if (!tools.current?.contains(event.target as Node)) setExpanded(false);
    }
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside);
    };
  }, [expanded]);

  function close() {
    setExpanded(false);
    toggle.current?.focus();
  }

  return (
    <nav className="ovn-controls" onClick={(event) => event.stopPropagation()}>
      <div
        className="ovn-tools"
        ref={tools}
        onClickCapture={(event) => {
          if (
            expanded &&
            event.target instanceof HTMLButtonElement &&
            event.target !== toggle.current
          )
            close();
        }}
        onKeyDown={(event) => {
          if (expanded && event.key === 'Escape') {
            event.stopPropagation();
            close();
          }
        }}
      >
        <button
          ref={toggle}
          type="button"
          className="ovn-toggle"
          aria-label={label('controls')}
          title={label('controls')}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        />
        {model.panels.includes('options') && (
          <button
            type="button"
            className="ovn-settings-link"
            aria-label={label('options')}
            title={label('options')}
            onClick={() => actions.open('options')}
          />
        )}
        <button
          type="button"
          className="ovn-auto"
          aria-pressed={model.auto}
          onClick={() => actions.setAuto(!model.auto)}
        >
          {label('auto')}
        </button>
        <button
          type="button"
          className="ovn-fast"
          aria-pressed={model.fast}
          onClick={() => actions.setFast(!model.fast)}
        >
          {label('fast')}
        </button>
        <div className="ovn-actions" hidden={!expanded}>
          <button type="button" onClick={actions.quickSave}>
            {label('quickSave')}
          </button>
          <button type="button" onClick={actions.quickLoad}>
            {label('quickLoad')}
          </button>
          {model.panels
            .filter((panel) => panel !== 'options')
            .map((panel) => (
              <button type="button" key={panel} onClick={() => actions.open(panel)}>
                {label(panel)}
              </button>
            ))}
        </div>
      </div>
      {(actions.previous || actions.advance) && (
        <div className="ovn-steps">
          <button
            type="button"
            className="ovn-prev"
            aria-label={label('previousLine')}
            title={label('previousLine')}
            disabled={!actions.previous || !model.canPrevious}
            onClick={actions.previous}
          />
          <button
            type="button"
            className="ovn-next"
            aria-label={label('nextLine')}
            title={label('nextLine')}
            disabled={!actions.advance || model.canAdvance === false}
            onClick={actions.advance}
          />
        </div>
      )}
    </nav>
  );
}

export function MenuPanelScreen({ model, actions }: MenuProps) {
  const label = useLabels();
  return (
    <nav className="ovn-tabs">
      {model.panels.map((panel) => (
        <button
          type="button"
          key={panel}
          aria-pressed={model.active === panel}
          onClick={() => actions.open(panel)}
        >
          {label(panel)}
        </button>
      ))}
      <button type="button" onClick={actions.close}>
        {label('close')}
      </button>
    </nav>
  );
}

export function GlobalDialogScreen({ model, actions }: DialogProps) {
  const label = useLabels();
  return (
    <section className="ovn-dialog">
      <h2>{model.title}</h2>
      <button type="button" onClick={actions.confirm}>
        {model.confirmText || label('confirm')}
      </button>
      <button type="button" onClick={actions.cancel}>
        {model.cancelText || label('cancel')}
      </button>
    </section>
  );
}
