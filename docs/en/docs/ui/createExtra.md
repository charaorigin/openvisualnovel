---
title: "createExtra · Gallery"
description: "Gallery."
---

# createExtra · Gallery

[Docs home](../README.md) · [Back to chapter](README.md)

Displays the gallery in the `extra` slot. Locked items are disabled. The host manages preview assets and releases URLs when closing the panel. If preview synchronously returns cleanup, it runs on stop, item change or disposal. Otherwise the component calls stop.

## createExtra(root, actions)

The `root` HTMLElement receives child nodes. Supply the callbacks below in `actions` and pass `model` to the returned instance’s `update(model)`. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model` | `Artwork[]` | Each item has kind (cg or bgm), name, url, series and an optional boolean locked flag |
| `actions.preview` | `(item:Artwork)=>void\|Cleanup` | Load and preview the selected asset |
| `actions.stop` | `()=>void` | Stop the preview and release resources |

You can also pass the array to update as items in `{ items, language, labels }`. Set language for the UI and override built-in text with labels.

Returns `{ update, destroy }`. Supply a new model when state changes. Call `destroy()` on unmount to release nodes and listeners.

## Example

```js
import { createExtra } from '@charaorigin/openvn-ui/screens'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('section'))
const view = createExtra(root, { preview: item => console.log(item.url), stop: () => console.log('Stop') })
view.update([{ kind: 'cg', name: 'Dusk', url: 'pier.webp', series: 'Station', locked: false }])
// On exit call view.destroy()
```

For runtime style changes, use [mountSlot](mountSlot.md) and [presets](defaultPreset.md).
