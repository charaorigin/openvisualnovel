---
title: "useGameUI"
description: "Control panels and dialogs."
---

# useGameUI

[Docs home](../README.md) · [Back to chapter](README.md)

Control panels and dialogs.

```text
useGameUI()
```

## Parameters

None.

## Return value and behavior

Returns panel, dialog, open(panel), close(), showDialog(dialog or null), run(operation) and report(error). The run method accepts synchronous or async functions and displays exceptions. Dialogs include title and onConfirm plus optional onCancel, confirmText and cancelText.

## Example

```tsx
import { useGameUI } from '@charaorigin/openvn-react'

export function Status() {
  const ui = useGameUI()
  return <button onClick={() => ui.open('options')}>Settings</button>
}
```

Call at the top level of a function component. Session hooks require [GameProvider](GameProvider.md).
