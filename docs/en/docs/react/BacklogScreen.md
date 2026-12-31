---
title: "BacklogScreen"
description: "Dialogue history."
---

# BacklogScreen

[Docs home](../README.md) · [Back to chapter](README.md)

Dialogue history. `defaultPreset` provides the `default` variant for the `backlog` slot. Map checkpoints with [getBacklog](../engine/getBacklog.md). Adjust callback indices if you reorder entries.

## Props · BacklogProps

The component accepts `model` and `actions` props and returns a React element. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model` | `Array<{speaker:string,text:string}>` | Speakers and text in original order |
| `actions.rewind` | `(index:number)=>void` | Rewind to a zero-based index |

## Standalone rendering

```tsx
import { BacklogScreen } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <BacklogScreen
    model={[{ speaker: 'Xia', text: 'The platform is over there.' }]}
    actions={{ rewind: index => console.log('History', index) }}
  />
}
```

## Engine integration

Run the following on the [registry](createScreenRegistry.md) passed to [GameProvider](GameProvider.md), then render with [ScreenSlot](ScreenSlot.md) or [GameScreens](GameScreens.md).

```ts
registry.select('backlog', 'default')
```
