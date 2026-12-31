---
title: "slot.subscribe"
description: "Watch the active entry."
---

# slot.subscribe

[Docs home](../README.md) · [Back to chapter](README.md)

Watch the active entry.

```text
slot.subscribe(listener: () => void)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `listener` | `()=>void` | Callback to read the snapshot again |

## Return value and behavior

Returns an unsubscribe function. Fires only on active entry changes.

## Example

```tsx
const off = slot.subscribe(() => console.log(slot.getSnapshot()?.id))
slot.select('default')
off()
```

This example uses `const slot = registry.slot("choose")`. See [registry.slot](registry.slot.md).
