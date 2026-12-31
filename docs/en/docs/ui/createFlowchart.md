---
title: "createFlowchart · Story flowchart"
description: "Story flowchart."
---

# createFlowchart · Story flowchart

[Docs home](../README.md) · [Back to chapter](README.md)

Displays the story flowchart in the `flowchart` slot. Locked nodes are disabled. Set unlocked by matching the keys from [unlockedNodes](../engine/unlockedNodes.md).

## createFlowchart(root, actions)

The `root` HTMLElement receives child nodes. Supply the callbacks below in `actions` and pass `model` to the returned instance’s `update(model)`. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model` | `FlowItem[]` | Each entry has chart, node and label strings and an unlocked boolean |
| `actions.jump` | `(chart:string,node:string)=>void` | Jump to an unlocked node |

You can also pass the array to update as items in `{ items, language, labels }`. Set language for the UI and override built-in text with labels.

Returns `{ update, destroy }`. Supply a new model when state changes. Call `destroy()` on unmount to release nodes and listeners.

## Example

```js
import { createFlowchart } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createFlowchart(root, { jump: (chart, node) => console.log(chart, node) })
view.update([{ chart: 'main', node: 'a', label: 'Platform', unlocked: true }])
// On exit call view.destroy()
```

For runtime style changes, use [mountSlot](mountSlot.md) and [presets](defaultPreset.md).
