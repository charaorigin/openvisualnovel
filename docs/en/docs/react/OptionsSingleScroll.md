---
title: "OptionsSingleScroll"
description: "Single-page settings."
---

# OptionsSingleScroll

[Docs home](../README.md) · [Back to chapter](README.md)

Single-page settings. `optionalVariants` provides the `single-scroll` variant for the `options` slot. The host can persist changes with [updateOptions](../engine/updateOptions.md) and reapply volume.

## Props · OptionsProps

The component accepts `model` and `actions` props and returns a React element. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model.settings` | `Setting[]` | Entries have string key and label, numeric min, max and initial and optional step (default 1) |
| `model.values` | `Record<string,unknown>` | Look up by key, falling back to initial |
| `model.busy` | `boolean` | Disable controls during writes |
| `actions.change` | `(key:string,value:number)=>void` | Submit one new value |

## Standalone rendering

```tsx
import { OptionsSingleScroll } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <OptionsSingleScroll
    model={{ settings: [{ key: 'volume', label: 'Volume', min: 0, max: 100, initial: 80 }],
    values: { volume: 55 }, busy: false }}
    actions={{ change: (key, value) => console.log(key, value) }}
  />
}
```

## Engine integration

Run the following on the [registry](createScreenRegistry.md) passed to [GameProvider](GameProvider.md), then render with [ScreenSlot](ScreenSlot.md) or [GameScreens](GameScreens.md).

```ts
registry.select('options', 'single-scroll')
```

Install [optionalVariants](optionalVariants.md) first.
