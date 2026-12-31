---
title: "ScreenSlot"
description: "Bind state and actions by slot name."
---

# ScreenSlot

[Docs home](../README.md) · [Back to chapter](README.md)

Bind state and actions by slot name.

```text
ScreenSlot(props)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `screen` | `ScreenId` | Slot name. See [defaultPreset](defaultPreset.md) |

## Return value and behavior

Returns null before startup completes or when the phase does not require this screen. Resolves the component from the registry and supplies model and actions.

## Example

```tsx
import { ScreenSlot } from '@charaorigin/openvn-react'

<ScreenSlot screen="choose" />
```

Place inside [GameProvider](GameProvider.md). GameScreens already mounts this component.
