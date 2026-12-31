---
title: "slot.has"
description: "Check static registrations."
---

# slot.has

[Docs home](../README.md) · [Back to chapter](README.md)

Check static registrations.

```text
slot.has(id: string)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `id` | `string` | Variant name in the current slot |

## Return value and behavior

Returns a boolean. Dynamically loaded entries are excluded from the static registry.

## Example

```tsx
console.log(slot.has('default'))
```

This example uses `const slot = registry.slot("choose")`. See [registry.slot](registry.slot.md).
