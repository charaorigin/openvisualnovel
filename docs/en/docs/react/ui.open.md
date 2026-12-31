---
title: "ui.open"
description: "Open a menu panel."
---

# ui.open

[Docs home](../README.md) · [Back to chapter](README.md)

Open a menu panel.

```text
ui.open(panel: Panel): void
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `panel` | `Panel` | save, load, options, backlog, flowchart or extra |

## Return value and behavior

Updates ui.panel. [GameScreens](GameScreens.md) mounts the corresponding content.

## Example

```tsx
import { useGameUI } from '@charaorigin/openvn-react'

export function Action() {
  const ui = useGameUI()
  return <button onClick={() => ui.open('options')}>Open a menu panel</button>
}
```

Requires [GameProvider](GameProvider.md). [GameScreens](GameScreens.md) renders menus and dialogs.
