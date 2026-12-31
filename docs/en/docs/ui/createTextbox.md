---
title: "createTextbox · Text box"
description: "Text box."
---

# createTextbox · Text box

[Docs home](../README.md) · [Back to chapter](README.md)

Displays the text box in the `textbox` slot. Only the last segment appears character by character. Set performing to false when finished. Supports `<br>`, `<em>` and ruby with rt. Other tags display literally.

On desktop the text box is centered at 80% of container width. Override `--ovn-textbox-width` on the container to change it. Viewports up to `60rem` and primarily touch devices use full width in either orientation. Text wraps and the height adjusts to fit.

## createTextbox(root, actions)

The `root` HTMLElement receives child nodes. Supply the callbacks below in `actions` and pass `model` to the returned instance’s `update(model)`. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model.language?` | `string` | Built-in labels use English for en and en-* and Chinese otherwise |
| `model.labels?` | `Record<string,string>` | Override individual built-in labels |
| `model.dialogId` | `string\|number` | Dialogue ID. Update for each line |
| `model.speaker` | `string` | Speaker, empty for narration |
| `model.segments` | `string[]` | Dialogue segments concatenated in order |
| `model.performing` | `boolean` | Whether an effect is running |
| `model.textDelay` | `number` | Milliseconds per character, 0 for instant display |
| `model.blocked` | `boolean` | Block clicks to advance |
| `model.isRead` | `boolean` | Show the read indicator |
| `actions.advance` | `()=>void` | Tell the host to complete or advance on click |

Returns `{ update, destroy }`. Supply a new model when state changes. Call `destroy()` on unmount to release nodes and listeners.

## Example

```js
import { createTextbox } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createTextbox(root, { advance: () => console.log('Advance') })
view.update({ dialogId: 'line-1', speaker: 'Xia', segments: ['Look, ', 'The train is here.'], performing: true,
    textDelay: 35, blocked: false, isRead: false })
// On exit call view.destroy()
```

For runtime style changes, use [mountSlot](mountSlot.md) and [presets](defaultPreset.md).
