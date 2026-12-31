---
title: "registry.register"
description: "Register a React screen."
---

# registry.register

[Docs home](../README.md) · [Back to chapter](README.md)

Register a React screen.

```text
registry.register(screen, id, component, options?)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `screen` | `ScreenId` | Slot ID |
| `id` | `string` | Nonempty variant name |
| `component` | `ScreenComponent` | React component for the slot |
| `options.replace?` | `boolean` | Defaults to false. Set true to replace an existing name |
| `options.name?` | `string` | Display name |
| `options.css?` | `string` | CSS text |
| `options.parts?` | `ScreenPart[]` | Editable region metadata |

## Return value and behavior

Returns a function that removes this registration. Removing a replacement leaves the old entry overwritten.

## Example

```tsx
import { CardChoices } from '@charaorigin/openvn-react/screens'
const remove = registry.register('choose', 'cards', CardChoices, { name: 'Ticket' })
registry.select('choose', 'cards')
```

Create registry with [createScreenRegistry](createScreenRegistry.md). Preset installation examples start with an empty registry.
