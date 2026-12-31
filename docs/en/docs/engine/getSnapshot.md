---
title: "getSnapshot"
description: "Get a read-only snapshot of the game."
---

# getSnapshot

[Docs home](../README.md) · [Back to chapter](README.md)

Get a read-only snapshot of the game.

```text
engine.getSnapshot(): GameView
```

## Parameters

None.

## Return value and behavior

The optional `language` holds the current language code. The `phase` is idle, title, playing or ended. The `sceneId` identifies the scene and `sentenceId` is the execution cursor, which may already point to the next line. The `dialog` array holds text segments. The `stage` includes showName, GameVar and layers. Pending requests appear in `choice` and `input`. Also available are busy, error, auto, fast, performing, textDelay and isRead.

## Example

```js
const view = engine.getSnapshot()
if (view.error) console.error(view.error)
else console.log(view.stage?.showName, view.dialog.join(''))
```

Create the `engine` in this example with [createEngine](createEngine.md).
