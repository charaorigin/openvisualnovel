---
title: "TextBoxScreen"
description: "Default text box."
---

# TextBoxScreen

[Docs home](../README.md) · [Back to chapter](README.md)

Default text box. `defaultPreset` provides the `default` variant for the `textbox` slot. Only the last segment appears character by character. Set performing to false when the host finishes the effect.

On desktop the text box is centered at 80% of container width. Override `--ovn-textbox-width` on the container to change it. Viewports up to `60rem` and primarily touch devices use full width in either orientation. Text wraps and the height adjusts to fit.

## Props · TextboxProps

The component accepts `model` and `actions` props and returns a React element. A `?` marks optional fields.

| Parameter | Type | Description |
| --- | --- | --- |
| `model.speaker` | `string` | Speaker, empty for narration |
| `model.segments` | `string[]` | Dialogue segments concatenated in order |
| `model.performing` | `boolean` | Whether an effect is running |
| `model.textDelay` | `number` | Milliseconds per character, 0 for instant display |
| `model.blocked` | `boolean` | Block clicks to advance |
| `model.isRead` | `boolean` | Show the read indicator |
| `actions.advance` | `()=>void` | Tell the host to complete or advance on click |

## Standalone rendering

```tsx
import { TextBoxScreen } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

export function Demo() {
  return <TextBoxScreen
    model={{ speaker: 'Xia', segments: ['Look, ', 'The train is here.'], performing: true,
    textDelay: 35, blocked: false, isRead: false }}
    actions={{ advance: () => console.log('Advance') }}
  />
}
```

## Engine integration

Run the following on the [registry](createScreenRegistry.md) passed to [GameProvider](GameProvider.md), then render with [ScreenSlot](ScreenSlot.md) or [GameScreens](GameScreens.md).

```ts
registry.select('textbox', 'default')
```
