---
title: "GameScreens"
description: "Compose the default game UI."
---

# GameScreens

[Docs home](../README.md) · [Back to chapter](README.md)

Compose the default game UI.

```text
GameScreens()
```

## Parameters

None.

## Return value and behavior

Shows loading progress during startup and mounts [LanguageSelector](LanguageSelector.md) when languages are configured. Once ready, displays the title, dialogue, choices, controls, menus and input according to the phase. Handles keyboard progression and scene errors. Mount the stage and ending screen separately.

## Example

```tsx
import { GameScreens } from '@charaorigin/openvn-react'

<GameScreens />
```

Place inside [GameProvider](GameProvider.md) alongside the stage.
