---
title: "CardChoices"
description: "Numbered cards."
---

# CardChoices

[Docs home](../README.md) · [Back to chapter](README.md)

Numbered cards for the `choose` slot. Register a variant such as `cards` yourself. Disabled choices ignore clicks. Use [engine.choose](../engine/choose.md) and refresh the request after each load.

## Props · ChoiceProps

The component accepts `model` and `actions` props and returns a React element. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model.requestId` | `string` | Current request ID |
| `model.label` | `string` | Choice prompt |
| `model.options` | `ChoiceOption[]` | Each item has string id and text fields and a boolean disabled flag |
| `actions.choose` | `(requestId,id)=>boolean` | Submit both string IDs and return whether the engine accepted the choice |

## Standalone rendering

```tsx
import { CardChoices } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <CardChoices
    model={{ requestId: 'q1', label: 'Where to?', options: [
    { id: '1', text: 'Enter the station', disabled: false },
    { id: '2', text: 'Board the train', disabled: true }
  ] }}
    actions={{ choose: (requestId, id) => { console.log(requestId, id); return true } }}
  />
}
```

## Engine integration

Run the following on the [registry](createScreenRegistry.md) passed to [GameProvider](GameProvider.md), then render with [ScreenSlot](ScreenSlot.md) or [GameScreens](GameScreens.md).

```ts
registry.register('choose', 'cards', CardChoices)
registry.select('choose', 'cards')
```
