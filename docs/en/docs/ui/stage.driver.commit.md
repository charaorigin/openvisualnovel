---
title: "stage.driver.commit"
description: "Commit the stage view."
---

# stage.driver.commit

[Docs home](../README.md) · [Back to chapter](README.md)

Commit the stage view.

```text
stage.driver.commit(scene, restoring?)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `scene.bgName` | `string` | Background file name. Pass an empty string to clear |
| `scene.layers` | `Record<string,Intent>` | figure:ID identifies a sprite. intent contains command, content and args |
| `restoring?` | `boolean` | Defaults to false. True on load to cancel animations and remove outgoing layers |

## Return value and behavior

Returns void. Images decode asynchronously. Supply transforms via setTransform:target layers.

## Example

```js
stage.driver.commit({ bgName: 'pier.webp', layers: {
  'figure:guide': { command: 'changeFigure', content: 'lin.webp', args: { left: true } }
} })
```

Use a stage from [createDomStage](createDomStage.md). Mount it before displaying a scene.
