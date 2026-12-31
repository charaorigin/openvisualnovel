---
title: "TitleEditorialRight"
description: "Right-aligned title menu."
---

# TitleEditorialRight

[Docs home](../README.md) · [Back to chapter](README.md)

Right-aligned title menu. `optionalVariants` provides the `editorial-right` variant for the `title` slot. Continue is disabled when no saves are available.

## Props · TitleProps

The component accepts `model` and `actions` props and returns a React element. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model.title` | `string` | Game title |
| `model.canContinue` | `boolean` | Allow resuming the game |
| `actions.start` | `()=>void` | Start a new game |
| `actions.resume` | `()=>void` | Load the latest regular save |
| `model.panels` | `Panel[]` | Available panels include save, load, options, backlog, flowchart and extra |
| `actions.open` | `(panel:Panel)=>void` | Open the specified panel |

## Standalone rendering

```tsx
import { TitleEditorialRight } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <TitleEditorialRight
    model={{ title: 'The Last Train', canContinue: false, panels: ['load', 'options'] }}
    actions={{ start: () => console.log('Start'), resume: () => console.log('Continue'), open: console.log }}
  />
}
```

## Engine integration

Run the following on the [registry](createScreenRegistry.md) passed to [GameProvider](GameProvider.md), then render with [ScreenSlot](ScreenSlot.md) or [GameScreens](GameScreens.md).

```ts
registry.select('title', 'editorial-right')
```

Install [optionalVariants](optionalVariants.md) first.
