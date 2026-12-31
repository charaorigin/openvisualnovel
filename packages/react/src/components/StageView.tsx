import { useLayoutEffect, useRef } from 'react';

export interface StageMount {
  mount(container: HTMLDivElement): void | (() => void);
}

export function StageView({ stage }: { stage: StageMount }) {
  const element = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (element.current) {
      return stage.mount(element.current);
    }
  }, [stage]);

  return <div className="ovn-stage" ref={element} />;
}

export function VideoOverlay({
  src,
  onComplete,
  onSkip,
}: {
  src: string;
  onComplete(): void;
  onSkip?(): void;
}) {
  return (
    <video
      key={src}
      className="ovn-video"
      src={src}
      autoPlay
      playsInline
      onEnded={onComplete}
      onClick={(event) => {
        event.stopPropagation();
        onSkip?.();
      }}
      onKeyDown={(event) => event.stopPropagation()}
    />
  );
}
