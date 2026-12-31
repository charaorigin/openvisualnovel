---
title: "ui.report"
description: "Display an error in the current player."
---

# ui.report

[Docs home](../README.md) · [Back to chapter](README.md)

Display an error in the current player.

```text
ui.report(error: unknown): void
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `error` | `unknown` | Error or a value convertible to text |

## Return value and behavior

Shows a dismissible alert using message for Error objects.

## Example

```tsx
import { useGameUI } from '@charaorigin/openvn-react'

export function Action() {
  const ui = useGameUI()
  return <button onClick={() => ui.report(new Error('Slot not found'))}>Display an error in the current player</button>
}
```

Requires [GameProvider](GameProvider.md). [GameScreens](GameScreens.md) renders menus and dialogs.
