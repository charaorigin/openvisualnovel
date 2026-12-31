---
title: "createChoices · Branching choices"
description: "Branching choices."
---

# createChoices · Branching choices

[Docs home](../README.md) · [Back to chapter](README.md)

Displays the branching choices in the `choose` slot. Disabled choices ignore clicks. Use [engine.choose](../engine/choose.md) and refresh the request after every load. The `label` appears above the choices and names the button group for assistive technology.

## createChoices(root, actions)

The `root` HTMLElement receives child nodes. Supply the callbacks below in `actions` and pass `model` to the returned instance’s `update(model)`. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model.language?` | `string` | Built-in labels use English for en and en-* and Chinese otherwise |
| `model.labels?` | `Record<string,string>` | Override individual built-in labels |
| `model.requestId` | `string` | Current request ID |
| `model.label` | `string` | Choice prompt |
| `model.options` | `ChoiceOption[]` | Each item has string id and text fields and a boolean disabled flag |
| `actions.choose` | `(requestId,id)=>boolean\|void` | Submit both string IDs and optionally return whether accepted |

Returns `{ update, destroy }`. Supply a new model when state changes. Call `destroy()` on unmount to release nodes and listeners.

## Example

```js
import { createChoices } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createChoices(root, { choose: (requestId, id) => { console.log(requestId, id); return true } })
view.update({ requestId: 'q1', label: 'Where to?', options: [
    { id: '1', text: 'Enter the station', disabled: false },
    { id: '2', text: 'Board the train', disabled: true }
  ] })
// On exit call view.destroy()
```

For runtime style changes, use [mountSlot](mountSlot.md) and [presets](defaultPreset.md).
