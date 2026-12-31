---
title: "stage.showTitle"
description: "Load the title background."
---

# stage.showTitle

[Docs home](../README.md) · [Back to chapter](README.md)

Load the title background.

```text
stage.showTitle(catalog, name): Promise<void>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `catalog` | `object` | Asset catalog with acquireUrl(id) |
| `name` | `string` | Image name in the background folder |

## Return value and behavior

Waits for decoding. An empty file name skips loading. During title preparation, use the catalog supplied to prepareTitle.

## Example

```js
await stage.showTitle(catalog, 'tower.webp')
```

Use a stage from [createPixiStage](createPixiStage.md). Mount it before displaying a scene.
