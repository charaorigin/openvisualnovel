---
title: "ui.showDialog"
description: "Show or dismiss a confirmation dialog."
---

# ui.showDialog

[Docs home](../README.md) · [Back to chapter](README.md)

Show or dismiss a confirmation dialog.

```text
ui.showDialog(dialog: Dialog | null): void
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `dialog` | `Dialog\|null` | Pass null to close |
| `title` | `string` | Prompt text |
| `confirmText?` | `string` | Confirm button label |
| `cancelText?` | `string` | Cancel button label |
| `onConfirm` | `()=>void\|Promise<void>` | Run after confirmation |
| `onCancel?` | `()=>void` | Run after cancellation |

## Return value and behavior

The [globalDialog slot](GlobalDialogScreen.md) closes before the callback. Calling showDialog(null) only clears the content.

## Example

```tsx
import { useGameUI } from '@charaorigin/openvn-react'

export function Action() {
  const ui = useGameUI()
  return <button onClick={() => ui.showDialog({ title: 'Open the load screen?', onConfirm: () => ui.open('load') })}>Show or dismiss a confirmation dialog</button>
}
```

Requires [GameProvider](GameProvider.md). [GameScreens](GameScreens.md) renders menus and dialogs.
