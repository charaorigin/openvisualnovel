---
title: "catalog.readJson"
description: "Parse a JSON file in the catalog."
---

# catalog.readJson

[Docs home](../README.md) · [Back to chapter](README.md)

Parse a JSON file in the catalog.

```text
catalog.readJson<T = unknown>(id: string): Promise<T>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `id` | `string` | Asset ID relative to the game root, with / separators |

## Return value and behavior

Rejects on missing files or invalid JSON. The type parameter provides static typing only and does not validate fields.

## Example

```js
const catalog = engine.resources
if (!catalog) throw new Error('Requires a mounted asset catalog')
if (catalog.has('flowchart.json')) console.log(await catalog.readJson('flowchart.json'))
```

This example uses an [engine](createEngine.md) booted with [createBrowserResources](createBrowserResources.md).
