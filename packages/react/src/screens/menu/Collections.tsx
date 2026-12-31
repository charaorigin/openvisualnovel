import { useState } from 'react';
import { useLabels } from '../../hooks/useLabels.js';
import type { BacklogProps, FlowchartProps, ExtraProps } from '../../registry/contracts.js';

export function BacklogScreen({ model, actions }: BacklogProps) {
  return (
    <div className="ovn-list" data-openvn-backlog-scroll="">
      {model.map((item, index) => (
        <button type="button" key={index} onClick={() => actions.rewind(index)}>
          <strong>{item.speaker}</strong> {item.text}
        </button>
      ))}
    </div>
  );
}

export function FlowchartDefault({ model, actions }: FlowchartProps) {
  const label = useLabels();
  return (
    <ol className="ovn-list">
      {model.map((item) => (
        <li key={item.chart + '-' + item.node}>
          <button
            type="button"
            disabled={!item.unlocked}
            onClick={() => actions.jump(item.chart, item.node)}
          >
            {item.unlocked ? item.label : label('locked')}
          </button>
        </li>
      ))}
    </ol>
  );
}

export function ExtraGalleryClassic({ model, actions }: ExtraProps) {
  const label = useLabels();
  return (
    <div className="ovn-gallery">
      {model.map((item, index) => (
        <button
          type="button"
          key={index}
          disabled={item.locked}
          onClick={() => actions.preview(item)}
        >
          {item.locked ? label('locked') : item.name}
        </button>
      ))}
      <button type="button" onClick={actions.stop}>
        {label('stop')}
      </button>
    </div>
  );
}

export function ExtraSplitTabs({ model, actions }: ExtraProps) {
  const [kind, setKind] = useState('cg');
  return (
    <>
      <nav className="ovn-tabs">
        {['cg', 'bgm'].map((tab) => (
          <button
            key={tab}
            type="button"
            aria-pressed={kind === tab}
            onClick={() => {
              actions.stop();
              setKind(tab);
            }}
          >
            {tab.toUpperCase()}
          </button>
        ))}
      </nav>
      <ExtraGalleryClassic
        model={model.filter((item) => item.kind === kind)}
        actions={actions}
      />
    </>
  );
}
