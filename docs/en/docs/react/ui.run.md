---
title: "ui.run"
description: "Run an action and show errors to the player."
---

# ui.run

[Docs home](../README.md) · [Back to chapter](README.md)

Run an action and show errors to the player.

```text
ui.run(operation): void
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `operation` | `()=>void\|Promise<void>` | Operation whose errors should be caught |

## Return value and behavior

Treat as a void operation per InterfaceState. Sends synchronous exceptions and Promise rejections to report.

## Example

```tsx
import { useGameUI } from '@charaorigin/openvn-react'

export function Action() {
  const ui = useGameUI()
  return <button onClick={() => ui.run(async () => { ui.open('backlog') })}>Run an action and show errors to the player</button>
}
```

Requires [GameProvider](GameProvider.md). [GameScreens](GameScreens.md) renders menus and dialogs.
