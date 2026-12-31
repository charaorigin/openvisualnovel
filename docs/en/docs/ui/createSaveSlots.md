---
title: "createSaveSlots · Save and load slots"
description: "Save and load slots."
---

# createSaveSlots · Save and load slots

[Docs home](../README.md) · [Back to chapter](README.md)

Displays the save and load slots in the `save` or `load` slot. With ten slots per page, page two starts at slot 10. Empty slots are disabled when loading. Use [createSaveController](createSaveController.md) to manage pagination and busy state.

## createSaveSlots(root, actions)

The `root` HTMLElement receives child nodes. Supply the callbacks below in `actions` and pass `model` to the returned instance’s `update(model)`. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model.language?` | `string` | Built-in labels use English for en and en-* and Chinese otherwise |
| `model.labels?` | `Record<string,string>` | Override individual built-in labels |
| `model.mode` | `string` | save to write, load to read |
| `model.page` | `number` | One-based page number |
| `model.pageSize` | `number` | Positive integer slot count per page |
| `model.summaries` | `SaveSummary[]` | Includes slot (zero-based), sceneId, text, saveTime and previewImage |
| `model.busy` | `boolean` | Disable slots during reads and writes |
| `model.error?` | `string` | Read or write error message |
| `actions.selectPage` | `(page:number)=>void` | Select a page |
| `actions.selectSlot` | `(slot:number)=>void` | Select an absolute slot number |

Returns `{ update, destroy }`. Supply a new model when state changes. Call `destroy()` on unmount to release nodes and listeners.

## Example

```js
import { createSaveSlots } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createSaveSlots(root, { selectPage: console.log, selectSlot: console.log })
view.update({ mode: 'save', page: 1, pageSize: 10, busy: false, summaries: [
    { slot: 0, sceneId: 'start.txt', text: 'The train has arrived', saveTime: '2026-01-02T08:00:00Z', previewImage: '' }
  ] })
// On exit call view.destroy()
```

For runtime style changes, use [mountSlot](mountSlot.md) and [presets](defaultPreset.md).
