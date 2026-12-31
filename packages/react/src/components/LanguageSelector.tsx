import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { LanguageOption } from '../session.js';

export interface LanguageSelectorProps {
  languages: readonly LanguageOption[];
  language: string;
  onChange(code: string): void;
  label?: string;
  disabled?: boolean;
}

export function LanguageSelector({
  languages,
  language,
  onChange,
  label = 'Language',
  disabled,
}: LanguageSelectorProps) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);
  const selected = Math.max(
    0,
    languages.findIndex(({ code }) => code === language),
  );
  const open = !disabled && !!languages[active];

  useLayoutEffect(() => {
    if (!open) setActive(-1);
    else list.current?.children[active]?.scrollIntoView?.({ block: 'nearest' });
  }, [active, open]);

  function choose(index: number) {
    setActive(-1);
    if (open && languages[index].code !== language) onChange(languages[index].code);
  }

  return (
    <div className="ovn-language" onClick={(event) => event.stopPropagation()}>
      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-controls={id}
        aria-expanded={open}
        aria-activedescendant={open ? id + '-' + active : undefined}
        disabled={disabled || !languages.length}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          setActive(open ? -1 : selected);
        }}
        onBlur={() => setActive(-1)}
        onKeyDown={(event) => {
          switch (event.key) {
            case 'ArrowDown':
              setActive(open ? Math.min(active + 1, languages.length - 1) : selected);
              break;
            case 'ArrowUp':
              setActive(open ? Math.max(active - 1, 0) : selected);
              break;
            case 'Home':
              setActive(0);
              break;
            case 'End':
              setActive(languages.length - 1);
              break;
            case 'Escape':
              if (!open) return;
              setActive(-1);
              break;
            case 'Enter':
            case ' ':
              if (!open) return;
              choose(active);
              break;
            default:
              return;
          }
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <span lang={languages[selected]?.code}>{languages[selected]?.label ?? label}</span>
      </button>
      <div
        id={id}
        role="listbox"
        ref={list}
        aria-label={label}
        hidden={!open}
        onMouseDown={(event) => event.preventDefault()}
      >
        {languages.map(({ code, label }, index) => (
          <div
            key={code}
            role="option"
            lang={code}
            id={id + '-' + index}
            aria-selected={index === selected}
            data-active={index === active}
            onClick={() => choose(index)}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
