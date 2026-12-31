---
title: "MenuPanelScreen"
description: "Menu navigation."
---

# MenuPanelScreen

[Docs home](../README.md) · [Back to chapter](README.md)

Menu navigation. `defaultPreset` provides the `default` variant for the `menuPanel` slot. Navigation switches panels. The corresponding slot displays the content.

## Props · MenuProps

The component accepts `model` and `actions` props and returns a React element. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model.active` | `Panel` | Current panel |
| `actions.close` | `()=>void` | Close the menu |
| `model.panels` | `Panel[]` | Available panels include save, load, options, backlog, flowchart and extra |
| `actions.open` | `(panel:Panel)=>void` | Open the specified panel |

## Standalone rendering

```tsx
import { MenuPanelScreen } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <MenuPanelScreen
    model={{ active: 'load', panels: ['load', 'options'] }}
    actions={{ open: console.log, close: () => console.log('Close') }}
  />
}
```

## Engine integration

Run the following on the [registry](createScreenRegistry.md) passed to [GameProvider](GameProvider.md), then render with [ScreenSlot](ScreenSlot.md) or [GameScreens](GameScreens.md).

```ts
registry.select('menuPanel', 'default')
```
