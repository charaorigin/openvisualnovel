import { useState } from 'react';
import type { SaveProps } from '../../registry/contracts.js';
import { useLabels } from '../../hooks/useLabels.js';

type Layout = 'grid' | 'vertical' | 'split';

function Slots({ model, actions, layout }: SaveProps & { layout: Layout }) {
  const label = useLabels();
  const [preview, setPreview] = useState<number>();
  const { page, pageSize, summaries } = model;
  const slots = Array.from(
    { length: pageSize },
    (_, offset) => (page - 1) * pageSize + offset,
  );
  const selected = summaries.find((item) => item.slot === preview) ?? summaries[0];

  return (
    <section aria-busy={model.busy}>
      <div className={'ovn-slots ovn-' + layout}>
        {layout === 'split' && (
          <aside>
            {selected?.previewImage && <img src={selected.previewImage} alt="" />}
            <p>{selected?.text || label('empty')}</p>
          </aside>
        )}
        <div className="ovn-slot-list">
          {slots.map((slot) => {
            const item = summaries.find((entry) => entry.slot === slot);
            return (
              <button
                key={slot}
                type="button"
                disabled={model.busy || (model.mode === 'load' && !item)}
                onClick={() => actions.selectSlot(slot)}
                onFocus={() => setPreview(slot)}
                onMouseEnter={() => setPreview(slot)}
              >
                <strong>{String(slot + 1).padStart(2, '0')}</strong>
                {layout !== 'split' && item?.previewImage && (
                  <img src={item.previewImage} alt="" />
                )}
                <span>{item?.text || label('empty')}</span>
                {item && (
                  <time dateTime={item.saveTime}>
                    {new Date(item.saveTime).toLocaleString()}
                  </time>
                )}
              </button>
            );
          })}
        </div>
      </div>
      {model.error && <p role="alert">{model.error}</p>}
      <nav className="ovn-tabs">
        <button
          type="button"
          disabled={page === 1}
          onClick={() => actions.selectPage(page - 1)}
        >
          {label('previous')}
        </button>
        <span>{page}</span>
        <button type="button" onClick={() => actions.selectPage(page + 1)}>
          {label('next')}
        </button>
      </nav>
    </section>
  );
}

export function SaveGrid2x5(props: SaveProps) {
  return <Slots {...props} layout="grid" />;
}

export function SaveListVertical(props: SaveProps) {
  return <Slots {...props} layout="vertical" />;
}

export function SaveSplitPreview(props: SaveProps) {
  return <Slots {...props} layout="split" />;
}

export function LoadGrid2x5(props: SaveProps) {
  return <Slots {...props} layout="grid" />;
}

export function LoadListVertical(props: SaveProps) {
  return <Slots {...props} layout="vertical" />;
}

export function LoadSplitPreview(props: SaveProps) {
  return <Slots {...props} layout="split" />;
}
