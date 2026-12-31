---
title: "createBottomControlPanel · Bottom control bar"
description: "Bottom control bar."
---

# createBottomControlPanel · Bottom control bar

[Docs home](../README.md) · [Back to chapter](README.md)

Displays the bottom control bar in the `bottomControlPanel` slot. The menu and settings sit at the top right. Provide `previous` or `advance` to show arrows together at the bottom left in landscape or on opposite bottom corners in portrait. Apply the latest snapshot after each action because autoplay and fast-forward are mutually exclusive.

## createBottomControlPanel(root, actions)

The `root` HTMLElement receives child nodes. Supply the callbacks below in `actions` and pass `model` to the returned instance’s `update(model)`. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model.language?` | `string` | Built-in labels use English for en and en-* and Chinese otherwise |
| `model.labels?` | `Record<string,string>` | Override individual built-in labels |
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

Returns `{ update, destroy }`. Supply a new model when state changes. Call `destroy()` on unmount to release nodes and listeners.

## Example

```js
import { createBottomControlPanel } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
root.style.cssText = 'position:relative;height:360px;display:grid;align-items:end'
const view = createBottomControlPanel(root, {
  open: console.log, setAuto: console.log, setFast: console.log,
  previous: () => console.log('Previous line'), advance: () => console.log('Next line'),
  quickSave: () => console.log('Quick save'), quickLoad: () => console.log('Quick load'),
})
view.update({ auto: false, fast: false, canPrevious: true, panels: ['save', 'load', 'options'] })
// On exit call view.destroy()
```

For runtime style changes, use [mountSlot](mountSlot.md) and [presets](defaultPreset.md).
