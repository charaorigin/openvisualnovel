---
title: "stage.driver.start"
description: "Start a stage effect."
---

# stage.driver.start

[Docs home](../README.md) · [Back to chapter](README.md)

Start a stage effect.

```text
stage.driver.start(intent)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `intent` | `Intent` | Includes command, content and args. Use pipes for line breaks in intro text |

## Return value and behavior

Returns void. Currently handles intro only. The commit method handles image changes and weather.

## Example

```js
stage.driver.start({ command: 'intro', content: 'Chapter One|The Last Train', args: {} })
```

Use a stage from [createPixiStage](createPixiStage.md). Mount it before displaying a scene.
