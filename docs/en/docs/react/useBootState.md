---
title: "useBootState"
description: "Subscribe to startup state."
---

# useBootState

[Docs home](../README.md) · [Back to chapter](README.md)

Subscribe to startup state.

```text
useBootState()
```

## Parameters

None.

## Return value and behavior

Returns BootState with phase, completed and optional total, unit and error. Avoid percentages when the total is unknown.

## Example

```tsx
import { useBootState } from '@charaorigin/openvn-react'

export function Status() {
  const boot = useBootState()
  return <p>{boot.phase} {boot.completed} / {boot.total ?? '…'}</p>
}
```

Call at the top level of a function component. Session hooks require [GameProvider](GameProvider.md).
