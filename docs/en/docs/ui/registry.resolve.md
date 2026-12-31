---
title: "registry.resolve"
description: "Look up a factory without changing selection."
---

# registry.resolve

[Docs home](../README.md) · [Back to chapter](README.md)

Look up a factory without changing selection.

```text
registry.resolve(screen, variant?)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `screen` | `string` | Slot name |
| `variant?` | `string` | Omit to use the current selection |

## Return value and behavior

Returns { variant, factory } with the same fallback rules as [select](registry.select.md).

## Example

```js
const { factory } = registry.resolve('backlog')
const view = await factory(document.body, { rewind: console.log })
view.update([{ speaker: 'Xia', text: 'All aboard!' }])
```

This example uses a registry with defaultPreset installed via [createRegistry](createRegistry.md).
