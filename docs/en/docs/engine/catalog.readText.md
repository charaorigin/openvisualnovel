---
title: "catalog.readText"
description: "Read a text asset from the catalog."
---

# catalog.readText

[Docs home](../README.md) · [Back to chapter](README.md)

Read a text asset from the catalog.

```text
catalog.readText(id: string): Promise<string>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `id` | `string` | Asset ID relative to the game root, with / separators |

## Return value and behavior

Rejects on missing files. Include the scene/ prefix for scenes.

## Example

```js
const catalog = engine.resources
if (!catalog) throw new Error('Requires a mounted asset catalog')
console.log(await catalog.readText('scene/start.txt'))
```

This example uses an [engine](createEngine.md) booted with [createBrowserResources](createBrowserResources.md).
