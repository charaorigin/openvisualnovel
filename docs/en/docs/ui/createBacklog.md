---
title: "createBacklog · Dialogue history"
description: "Dialogue history."
---

# createBacklog · Dialogue history

[Docs home](../README.md) · [Back to chapter](README.md)

Displays the dialogue history in the `backlog` slot. Map checkpoints with [getBacklog](../engine/getBacklog.md). Adjust callback indices if you reorder entries.

## createBacklog(root, actions)

The `root` HTMLElement receives child nodes. Supply the callbacks below in `actions` and pass `model` to the returned instance’s `update(model)`. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model` | `Array<{speaker:string,text:string}>` | Speakers and text in original order |
| `actions.rewind` | `(index:number)=>void` | Rewind to a zero-based index |

You can also pass the array to update as items in `{ items, language, labels }`. Set language for the UI and override built-in text with labels.

Returns `{ update, destroy }`. Supply a new model when state changes. Call `destroy()` on unmount to release nodes and listeners.

## Example

```js
import { createBacklog } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createBacklog(root, { rewind: index => console.log('History', index) })
view.update([{ speaker: 'Xia', text: 'The platform is over there.' }])
// On exit call view.destroy()
```

For runtime style changes, use [mountSlot](mountSlot.md) and [presets](defaultPreset.md).
