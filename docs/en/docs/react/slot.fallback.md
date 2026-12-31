---
title: "slot.fallback"
description: "Get the entry for the built-in default name."
---

# slot.fallback

[Docs home](../README.md) · [Back to chapter](README.md)

Get the entry for the built-in default name.

```text
slot.fallback()
```

## Parameters

None.

## Return value and behavior

Returns the default entry or undefined if unregistered. Leaves selection unchanged.

## Example

```tsx
console.log(slot.fallback()?.id)
```

This example uses `const slot = registry.slot("choose")`. See [registry.slot](registry.slot.md).
