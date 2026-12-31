---
title: "ui.close"
description: "Close the menu panel."
---

# ui.close

[Docs home](../README.md) · [Back to chapter](README.md)

Close the menu panel.

```text
ui.close(): void
```

## Parameters

None.

## Return value and behavior

Sets ui.panel to null. Use showDialog(null) to dismiss a confirmation dialog.

## Example

```tsx
import { useGameUI } from '@charaorigin/openvn-react'

export function Action() {
  const ui = useGameUI()
  return <button onClick={() => ui.close()}>Close the menu panel</button>
}
```

Requires [GameProvider](GameProvider.md). [GameScreens](GameScreens.md) renders menus and dialogs.
