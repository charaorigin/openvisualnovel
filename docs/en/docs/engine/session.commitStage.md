---
title: "session.commitStage"
description: "Commit the computed stage."
---

# session.commitStage

[Docs home](../README.md) · [Back to chapter](README.md)

Commit the computed stage.

```text
session.commitStage(sceneId?: string): void
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `sceneId?` | `string` | Defaults to the current scene name in sceneManager |

## Return value and behavior

Copies calculation to committed. During playing, publishes currentDialogSegments or falls back to showText.

## Example

```js
session.calculation.showText = 'Welcome aboard.'
session.commitStage('station.txt')
```

Get session from `createRuntime(session)` in the [managed createEngine overload](createEngine.md).
