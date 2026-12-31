---
title: "GlobalDialogScreen"
description: "Confirmation dialog."
---

# GlobalDialogScreen

[Docs home](../README.md) · [Back to chapter](README.md)

Confirmation dialog. `defaultPreset` provides the `default` variant for the `globalDialog` slot. The host closes the dialog after the callback. Use the input component for text entry.

## Props · DialogProps

The component accepts `model` and `actions` props and returns a React element. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model.title` | `string` | Message body |
| `model.confirmText?` | `string` | Confirm button label, defaults to Confirm |
| `model.cancelText?` | `string` | Cancel button label, defaults to Cancel |
| `actions.confirm` | `()=>void` | Confirm action |
| `actions.cancel` | `()=>void` | Cancel action |

## Standalone rendering

```tsx
import { GlobalDialogScreen } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <GlobalDialogScreen
    model={{ title: 'Restart?', confirmText: 'Restart', cancelText: 'Stay' }}
    actions={{ confirm: () => console.log('Confirm'), cancel: () => console.log('Cancel') }}
  />
}
```

## Engine integration

Run the following on the [registry](createScreenRegistry.md) passed to [GameProvider](GameProvider.md), then render with [ScreenSlot](ScreenSlot.md) or [GameScreens](GameScreens.md).

```ts
registry.select('globalDialog', 'default')
```
