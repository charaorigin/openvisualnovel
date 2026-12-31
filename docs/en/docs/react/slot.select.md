---
title: "slot.select"
description: "Select a variant for the current slot."
---

# slot.select

[Docs home](../README.md) · [Back to chapter](README.md)

Select a variant for the current slot.

```text
slot.select(id?, layer?): void
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `id?` | `string` | Variant name. Omit to clear selection |
| `layer?` | `string` | project or template, defaults to project |

## Return value and behavior

Subscribers receive changes to the active entry. For priorities, see [registry.select](registry.select.md).

## Example

```tsx
import { createScreenRegistry } from '@charaorigin/openvn-react'
const slot = createScreenRegistry().slot('choose')
slot.select('default')
```

For more examples see [registry.slot](registry.slot.md).
