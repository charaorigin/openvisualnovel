---
title: "stage.driver.start"
description: "Start a stage effect."
---

# stage.driver.start

[Docs home](../README.md) · [Back to chapter](README.md)

Start a stage effect.

```text
stage.driver.start(intent, complete)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `intent` | `Intent` | Includes command, content and args. Use pipes for line breaks in intro text |
| `complete` | `()=>void` | Notify the engine when the fade completes |

## Return value and behavior

Returns a cancel function for an active transition or undefined otherwise. Call commit then start synchronously with positive duration in milliseconds. Canceling only cleans up the animation.

## Example

```js
stage.driver.start({ command: 'intro', content: 'Chapter One|The Last Train', args: {} }, () => console.log('Done'))
```

Use a stage from [createDomStage](createDomStage.md). Mount it before displaying a scene.
