---
title: "createOptions · Options sliders"
description: "Options sliders."
---

# createOptions · Options sliders

[Docs home](../README.md) · [Back to chapter](README.md)

Displays the options sliders in the `options` slot. The host can persist changes with [updateOptions](../engine/updateOptions.md) and reapply volume.

## createOptions(root, actions)

The `root` HTMLElement receives child nodes. Supply the callbacks below in `actions` and pass `model` to the returned instance’s `update(model)`. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model.settings` | `Setting[]` | Entries have string key and label, numeric min, max and initial and optional step (default 1) |
| `model.values` | `Record<string,unknown>` | Look up by key, falling back to initial |
| `model.busy` | `boolean` | Disable controls during writes |
| `actions.change` | `(key:string,value:number)=>void` | Submit one new value |

Returns `{ update, destroy }`. Supply a new model when state changes. Call `destroy()` on unmount to release nodes and listeners.

## Example

```js
import { createOptions } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createOptions(root, { change: (key, value) => console.log(key, value) })
view.update({ settings: [{ key: 'volume', label: 'Volume', min: 0, max: 100, initial: 80 }],
    values: { volume: 55 }, busy: false })
// On exit call view.destroy()
```

For runtime style changes, use [mountSlot](mountSlot.md) and [presets](defaultPreset.md).
