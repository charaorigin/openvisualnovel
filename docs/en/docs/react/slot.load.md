---
title: "slot.load"
description: "Load a variant asynchronously in the current slot."
---

# slot.load

[Docs home](../README.md) · [Back to chapter](README.md)

Load a variant asynchronously in the current slot.

```text
slot.load(id, loader, layer?): Promise<boolean>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `id` | `string` | Variant name |
| `loader` | `()=>Promise<Variant>` | Return an object with component |
| `layer?` | `string` | project or template, defaults to project |

## Return value and behavior

Returns false for stale requests and true on success. You can [retry](slot.retry.md) after failure.

## Example

```tsx
import { createScreenRegistry } from '@charaorigin/openvn-react'
const slot = createScreenRegistry().slot('choose')
await slot.load('cards', async () => ({
  component: (await import('@charaorigin/openvn-react/screens')).CardChoices
}))
```

For more examples see [registry.slot](registry.slot.md).
