---
title: "ExtraSplitTabs"
description: "Separate CG and BGM tabs."
---

# ExtraSplitTabs

[Docs home](../README.md) · [Back to chapter](README.md)

Separate CG and BGM tabs. `optionalVariants` provides the `split-tabs` variant for the `extra` slot. Locked items are disabled. The host manages preview assets and releases URLs when the panel closes.

## Props · ExtraProps

The component accepts `model` and `actions` props and returns a React element. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model` | `Artwork[]` | Each item has kind (cg or bgm), name, url, series and an optional boolean locked flag |
| `actions.preview` | `(item:Artwork)=>void` | Load and preview the selected asset |
| `actions.stop` | `()=>void` | Stop the preview and release resources |

## Standalone rendering

```tsx
import { ExtraSplitTabs } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <ExtraSplitTabs
    model={[{ kind: 'cg', name: 'Dusk', url: 'pier.webp', series: 'Station', locked: false }]}
    actions={{ preview: item => console.log(item.url), stop: () => console.log('Stop') }}
  />
}
```

## Engine integration

Run the following on the [registry](createScreenRegistry.md) passed to [GameProvider](GameProvider.md), then render with [ScreenSlot](ScreenSlot.md) or [GameScreens](GameScreens.md).

```ts
registry.select('extra', 'split-tabs')
```

Install [optionalVariants](optionalVariants.md) first.
