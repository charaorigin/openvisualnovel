---
title: "createGlobalDialog · Confirmation dialog"
description: "Confirmation dialog."
---

# createGlobalDialog · Confirmation dialog

[Docs home](../README.md) · [Back to chapter](README.md)

Displays the confirmation dialog in the `globalDialog` slot. The host closes the dialog after the callback. Use the input component for text entry.

## createGlobalDialog(root, actions)

The `root` HTMLElement receives child nodes. Supply the callbacks below in `actions` and pass `model` to the returned instance’s `update(model)`. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model.language?` | `string` | Built-in labels use English for en and en-* and Chinese otherwise |
| `model.labels?` | `Record<string,string>` | Override individual built-in labels |
| `model.title` | `string` | Message body |
| `model.confirmText?` | `string` | Confirm button label, defaults to Confirm |
| `model.cancelText?` | `string` | Cancel button label, defaults to Cancel |
| `actions.confirm` | `()=>void` | Confirm action |
| `actions.cancel` | `()=>void` | Cancel action |

Returns `{ update, destroy }`. Supply a new model when state changes. Call `destroy()` on unmount to release nodes and listeners.

## Example

```js
import { createGlobalDialog } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createGlobalDialog(root, { confirm: () => view.destroy(), cancel: () => view.destroy() })
view.update({ title: 'Restart?', confirmText: 'Restart', cancelText: 'Stay' })
// On exit call view.destroy()
```

For runtime style changes, use [mountSlot](mountSlot.md) and [presets](defaultPreset.md).
