---
title: "registry.slot"
description: "Get the interface for one slot."
---

# registry.slot

[Docs home](../README.md) · [Back to chapter](README.md)

Get the interface for one slot.

```text
registry.slot(screen: ScreenId)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `screen` | `ScreenId` | For example title or choose |

## Return value and behavior

Creates a slot on the first call and reuses it afterward. slot.register, select and load mirror the registry methods without the first screen argument.

## Example

```tsx
const slot = registry.slot('choose')
console.log(slot.getSnapshot()?.id)
```

Create registry with [createScreenRegistry](createScreenRegistry.md). Preset installation examples start with an empty registry.
