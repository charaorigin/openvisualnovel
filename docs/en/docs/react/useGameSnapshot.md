---
title: "useGameSnapshot"
description: "Subscribe to the story view."
---

# useGameSnapshot

[Docs home](../README.md) · [Back to chapter](README.md)

Subscribe to the story view.

```text
useGameSnapshot()
```

## Parameters

None.

## Return value and behavior

Returns GameView. Changes to phase, scene, dialogue, choices, input or playback trigger a render.

## Example

```tsx
import { useGameSnapshot } from '@charaorigin/openvn-react'

export function Status() {
  const view = useGameSnapshot()
  return <p>{view.dialog.join('')}</p>
}
```

Call at the top level of a function component. Session hooks require [GameProvider](GameProvider.md).
