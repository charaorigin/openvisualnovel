---
title: "useEngine"
description: "Get the current GameSession."
---

# useEngine

[Docs home](../README.md) · [Back to chapter](README.md)

Get the current GameSession.

```text
useEngine()
```

## Parameters

None.

## Return value and behavior

Returns the session from [GameProvider](GameProvider.md) without subscribing to snapshots. Use it to issue commands and [useGameSnapshot](useGameSnapshot.md) to display state.

## Example

```tsx
import { useEngine } from '@charaorigin/openvn-react'

export function Status() {
  const engine = useEngine()
  return <button onClick={() => engine.advance()}>Next line</button>
}
```

Call at the top level of a function component. Session hooks require [GameProvider](GameProvider.md).
