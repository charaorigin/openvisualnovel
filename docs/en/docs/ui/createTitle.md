---
title: "createTitle · Title"
description: "Title."
---

# createTitle · Title

[Docs home](../README.md) · [Back to chapter](README.md)

Displays the title in the `title` slot. Continue is disabled when no saves are available.

## createTitle(root, actions)

The `root` HTMLElement receives child nodes. Supply the callbacks below in `actions` and pass `model` to the returned instance’s `update(model)`. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model.language?` | `string` | Built-in labels use English for en and en-* and Chinese otherwise |
| `model.labels?` | `Record<string,string>` | Override individual built-in labels |
| `model.title` | `string` | Game title |
| `model.canContinue` | `boolean` | Allow resuming the game |
| `actions.start` | `()=>void` | Start a new game |
| `actions.resume` | `()=>void` | Load the latest regular save |
| `model.panels` | `Panel[]` | Available panels include save, load, options, backlog, flowchart and extra |
| `actions.open` | `(panel:Panel)=>void` | Open the specified panel |

Returns `{ update, destroy }`. Supply a new model when state changes. Call `destroy()` on unmount to release nodes and listeners.

## Example

```js
import { createTitle } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createTitle(root, { start: () => console.log('Start'), resume: () => console.log('Continue'), open: console.log })
view.update({ title: 'The Last Train', canContinue: false, panels: ['load', 'options'] })
// On exit call view.destroy()
```

For runtime style changes, use [mountSlot](mountSlot.md) and [presets](defaultPreset.md).
