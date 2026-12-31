---
title: "BottomControlPanelScreen"
description: "Bottom control bar."
---

# BottomControlPanelScreen

[Docs home](../README.md) · [Back to chapter](README.md)

Bottom control bar. `defaultPreset` provides the `default` variant for the `bottomControlPanel` slot. The menu and settings sit at the top right. Provide `previous` or `advance` to show arrows together at the bottom left in landscape or on opposite bottom corners in portrait. Apply the latest snapshot after each action because autoplay and fast-forward are mutually exclusive.

## Props · ControlsProps

The component accepts `model` and `actions` props and returns a React element. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model.auto` | `boolean` | Autoplay state |
| `model.fast` | `boolean` | Fast-forward state |
| `model.canPrevious?` | `boolean` | Allow going back, default false |
| `model.canAdvance?` | `boolean` | Allow advancing. Set to false while waiting for a choice |
| `actions.previous?` | `()=>void` | Go back one line |
| `actions.advance?` | `()=>void` | Complete dialogue or advance |
| `actions.setAuto` | `(enabled:boolean)=>void` | Toggle autoplay |
| `actions.setFast` | `(enabled:boolean)=>void` | Toggle fast-forward |
| `actions.quickSave` | `()=>void` | Quick save |
| `actions.quickLoad` | `()=>void` | Quick load |
| `model.panels` | `Panel[]` | Available panels include save, load, options, backlog, flowchart and extra |
| `actions.open` | `(panel:Panel)=>void` | Open the specified panel |

## Standalone rendering

```tsx
import { BottomControlPanelScreen } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <div className="ovn" style={{ height: 360, display: 'grid', alignItems: 'end' }}>
    <BottomControlPanelScreen
      model={{ auto: false, fast: false, canPrevious: true, panels: ['save', 'load', 'options'] }}
      actions={{
        open: console.log, setAuto: console.log, setFast: console.log,
        previous: () => console.log('Previous line'), advance: () => console.log('Next line'),
        quickSave: () => console.log('Quick save'), quickLoad: () => console.log('Quick load'),
      }}
    />
  </div>
}
```

## Engine integration

Run the following on the [registry](createScreenRegistry.md) passed to [GameProvider](GameProvider.md), then render with [ScreenSlot](ScreenSlot.md) or [GameScreens](GameScreens.md).

```ts
registry.select('bottomControlPanel', 'default')
```
