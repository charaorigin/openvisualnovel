---
title: "registry.select"
description: "Select a variant for future updates."
---

# registry.select

[Docs home](../README.md) · [Back to chapter](README.md)

Select a variant for future updates.

```text
registry.select(screen, variant)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `screen` | `string` | Slot name |
| `variant` | `string` | Variant name |

## Return value and behavior

Returns the resolved { variant, factory }. Missing variants fall back to default and then the first entry. Throws if the slot is missing. Call update again for a visible component.

## Example

```js
const entry = registry.select('save', 'grid-2x5')
console.log(entry.variant)
```

This example uses a registry with defaultPreset installed via [createRegistry](createRegistry.md).
