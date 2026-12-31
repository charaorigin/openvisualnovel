---
title: "LoadSplitPreview"
description: "Load with split preview."
---

# LoadSplitPreview

[Docs home](../README.md) · [Back to chapter](README.md)

Load with split preview. `optionalVariants` provides the `split-preview` variant for the `load` slot. With ten slots per page, the first slot on page two is 10. Empty slots are disabled when loading.

## Props · SaveProps

The component accepts `model` and `actions` props and returns a React element. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model.mode` | `string` | save to write, load to read |
| `model.page` | `number` | One-based page number |
| `model.pageSize` | `number` | Positive integer slot count per page |
| `model.summaries` | `SaveSummary[]` | Includes slot (zero-based), sceneId, text, saveTime and previewImage |
| `model.busy` | `boolean` | Disable slots during reads and writes |
| `model.error?` | `string` | Read or write error message |
| `actions.selectPage` | `(page:number)=>void` | Select a page |
| `actions.selectSlot` | `(slot:number)=>void` | Select an absolute slot number |

## Standalone rendering

```tsx
import { LoadSplitPreview } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <LoadSplitPreview
    model={{ mode: 'load', page: 1, pageSize: 10, busy: false, summaries: [
    { slot: 0, sceneId: 'start.txt', text: 'The train has arrived', saveTime: '2026-01-02T08:00:00Z', previewImage: '' }
  ] }}
    actions={{ selectPage: console.log, selectSlot: console.log }}
  />
}
```

## Engine integration

Run the following on the [registry](createScreenRegistry.md) passed to [GameProvider](GameProvider.md), then render with [ScreenSlot](ScreenSlot.md) or [GameScreens](GameScreens.md).

```ts
registry.select('load', 'split-preview')
```

Install [optionalVariants](optionalVariants.md) first.
