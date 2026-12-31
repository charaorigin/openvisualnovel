---
title: "createPixiStage"
description: "Create a Pixi stage for images and weather."
---

# createPixiStage

[Docs home](../README.md) · [Back to chapter](README.md)

Create a Pixi stage for images and weather.

```text
createPixiStage(resources: () => PixiResources): PixiStage
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `resources` | `()=>PixiResources` | Synchronously return a catalog with acquireUrl(id). Each image request returns url and release() |

## Return value and behavior

Returns mount, driver, showTitle, clearTitle and thumbnail. The canvas uses a 1920 × 1080 design. Mount before committing. In React, render [StageView](StageView.md) first.

## Example

```ts
import { createPixiStage } from '@charaorigin/openvn-react/pixi'

import { createEngine, type Catalog } from '@charaorigin/openvn-engine'
import { createBrowserResources } from '@charaorigin/openvn-engine/browser'

function resources(): Catalog {
  if (!engine.resources) throw Error('Stage is not mounted')
  return engine.resources
}
const stage = createPixiStage(resources)
const engine = createEngine({
  source: createBrowserResources({
    gameId: 'com.example.openvndemo', manifestUrl: './content/manifest.json'
  }),
  stage: stage.driver, thumbnail: stage.thumbnail,
  prepareTitle: catalog => stage.showTitle(catalog, 'tower.webp')
})
```
