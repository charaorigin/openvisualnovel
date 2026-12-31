---
title: "catalog.has"
description: "Check whether an asset exists."
---

# catalog.has

[Docs home](../README.md) · [Back to chapter](README.md)

Check whether an asset exists.

```text
catalog.has(id: string): boolean
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `id` | `string` | Asset ID relative to the game root, with / separators |

## Return value and behavior

Matches the entire logical path exactly. Useful for optional configuration and gallery assets.

## Example

```js
const catalog = engine.resources
if (!catalog) throw new Error('Requires a mounted asset catalog')
console.log(catalog.has('flowchart.json'))
```

This example uses an [engine](createEngine.md) booted with [createBrowserResources](createBrowserResources.md).
