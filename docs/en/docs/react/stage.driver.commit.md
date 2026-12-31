---
title: "stage.driver.commit"
description: "Commit the stage view."
---

# stage.driver.commit

[Docs home](../README.md) · [Back to chapter](README.md)

Commit the stage view.

```text
stage.driver.commit(scene)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `scene.bgName` | `string` | Background file name. Pass an empty string to clear |
| `scene.layers` | `Record<string,Intent>` | figure:ID identifies a sprite. intent contains command, content and args |

## Return value and behavior

Returns void. Images decode asynchronously. The last pixi: layer visited controls the weather.

## Example

```js
stage.driver.commit({ bgName: 'pier.webp', layers: {
  'figure:guide': { command: 'changeFigure', content: 'lin.webp', args: { left: true } }
} })
```

Use a stage from [createPixiStage](createPixiStage.md). Mount it before displaying a scene.
