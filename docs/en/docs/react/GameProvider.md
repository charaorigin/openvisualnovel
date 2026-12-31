---
title: "GameProvider"
description: "Provide session, registry and menu state to children."
---

# GameProvider

[Docs home](../README.md) · [Back to chapter](README.md)

Provide session, registry and menu state to children.

```text
GameProvider(props: GameProviderProps)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `engine` | `GameSession` | Story session returned by [createEngine](../engine/createEngine.md) |
| `registry` | `ScreenRegistry` | Registry with presets installed |
| `children?` | `ReactNode` | Stage and UI |
| `options.title?` | `string` | Title text |
| `options.language?` | `string` | Snapshot language takes precedence, followed by this value, the first list entry and zh-CN |
| `options.languages?` | `LanguageOption[]` | Language list with code and label, defaults to engine.languages |
| `options.onLanguageChange?` | `(code:string)=>void\|Promise<void>` | Custom handler, defaults to [engine.setLanguage](../engine/setLanguage.md) |
| `options.translate?` | `(key:string,language:string)=>string` | Override built-in translations |
| `options.panels?` | `Panel[]` | Available menus |
| `options.settings?` | `Setting[]` | Custom settings. See [Options](OptionsSingleScroll.md) |
| `options.nodes?` | `FlowNode[]` | Each item has chart, node and label |
| `options.preview?` | `(item:Artwork)=>Cleanup` | Gallery preview, returns a cleanup function |

## Return value and behavior

Provides context to children. Menus and confirmation dialogs pause autoplay and fast-forward. Closing them resumes playback if the stage is unchanged. The host handles startup and disposal.

## Example

```tsx
import { GameProvider, GameScreens, createScreenRegistry } from '@charaorigin/openvn-react'

import { defaultPreset } from '@charaorigin/openvn-react/screens'
import type { GameSession } from '@charaorigin/openvn-react'
const registry = createScreenRegistry()
registry.install(defaultPreset)
export function Player({ engine }: { engine: GameSession }) {
  return <GameProvider engine={engine} registry={registry} options={{ title: 'The Last Train' }}>
    <GameScreens />
  </GameProvider>
}
```
