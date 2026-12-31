---
title: "createDomStage"
description: "Create a DOM stage without React."
---

# createDomStage

[Docs home](../README.md) · [Back to chapter](README.md)

Create a DOM stage without React.

```text
createDomStage(resources): DomStage
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `resources` | `()=>Catalog` | Return the current catalog supporting acquireUrl(id) → { url, release } |

## Return value and behavior

Returns mount, driver, showTitle, clearTitle, thumbnail and skip. Mount in a positioned container with explicit dimensions. Supports backgrounds, sprites, basic transforms, fades and intro.

## Example

```js
import { createDomStage } from '@charaorigin/openvn-ui/stage'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('div'))
root.style.cssText = 'position:relative;height:60vh'
const catalog = {
  acquireUrl(id) { return { url: './game/' + id, release() {} } }
}
const stage = createDomStage(() => catalog)
const detach = stage.mount(root)
stage.driver.commit({ bgName: 'pier.webp', layers: {} })
// Call detach() to unmount temporarily or stage.driver.dispose() for permanent disposal.
```

This example assumes direct access to the game directory. With asset packs, use [engine.resources](../engine/catalog.acquireUrl.md) and pass stage.driver and stage.thumbnail to the engine.
