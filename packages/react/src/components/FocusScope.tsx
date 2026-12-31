import { useLayoutEffect, useRef, type PropsWithChildren } from 'react';

export function FocusScope({ children, close }: PropsWithChildren<{ close?(): void }>) {
  const container = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = container.current!;
    const trigger = document.activeElement;
    const first = element.querySelector<HTMLElement>('input, button:enabled');
    (first ?? element).focus();
    return () => {
      if (
        trigger instanceof HTMLElement &&
        trigger.isConnected &&
        element.contains(document.activeElement)
      ) {
        trigger.focus();
      }
    };
  }, []);

  return (
    <div
      ref={container}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      className="ovn-modal"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.nativeEvent.isComposing) {
          return;
        }
        if (event.key === 'Escape') {
          close?.();
        }
        if (event.key !== 'Tab') {
          return;
        }
        const controls = event.currentTarget.querySelectorAll<HTMLElement>(
          'button:enabled, input:enabled, select:enabled, [tabindex="0"]',
        );
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (
          !first ||
          (event.shiftKey && event.target === first) ||
          (!event.shiftKey && event.target === last)
        ) {
          event.preventDefault();
          const target = event.shiftKey ? last : first;
          target?.focus();
        }
      }}
    >
      {children}
    </div>
  );
}
