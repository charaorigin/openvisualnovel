---
title: "createMenuPanel · Menu navigation"
description: "Menu navigation."
---

# createMenuPanel · Menu navigation

[Docs home](../README.md) · [Back to chapter](README.md)

Displays the menu navigation in the `menuPanel` slot. Navigation switches panels. The corresponding slot displays the content.

## createMenuPanel(root, actions)

The `root` HTMLElement receives child nodes. Supply the callbacks below in `actions` and pass `model` to the returned instance’s `update(model)`. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model.language?` | `string` | Built-in labels use English for en and en-* and Chinese otherwise |
| `model.labels?` | `Record<string,string>` | Override individual built-in labels |
| `model.active` | `Panel` | Current panel |
| `actions.close` | `()=>void` | Close the menu |
| `model.panels` | `Panel[]` | Available panels include save, load, options, backlog, flowchart and extra |
| `actions.open` | `(panel:Panel)=>void` | Open the specified panel |

Returns `{ update, destroy }`. Supply a new model when state changes. Call `destroy()` on unmount to release nodes and listeners.

## Example

```js
import { createMenuPanel } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createMenuPanel(root, { open: console.log, close: () => console.log('Close') })
view.update({ active: 'load', panels: ['load', 'options'] })
// On exit call view.destroy()
```

For runtime style changes, use [mountSlot](mountSlot.md) and [presets](defaultPreset.md).
