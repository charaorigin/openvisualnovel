---
title: "slot.register"
description: "Register a component in the current slot."
---

# slot.register

[Docs home](../README.md) · [Back to chapter](README.md)

Register a component in the current slot.

```text
slot.register(id, component, options?)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `id` | `string` | Variant name |
| `component` | `ScreenComponent` | Component for the current slot |
| `options?` | `Registration` | Optional replace, css, name and parts |

## Return value and behavior

Returns an unregister function. Shares registrations with [registry.register](registry.register.md).

## Example

```tsx
import { createScreenRegistry } from '@charaorigin/openvn-react'
const slot = createScreenRegistry().slot('choose')
import { CardChoices } from '@charaorigin/openvn-react/screens'
const unregister = slot.register('cards', CardChoices)
```

For more examples see [registry.slot](registry.slot.md).
