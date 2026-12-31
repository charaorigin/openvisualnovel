---
title: "stage.thumbnail"
description: "Capture a save thumbnail."
---

# stage.thumbnail

[Docs home](../README.md) · [Back to chapter](README.md)

Capture a save thumbnail.

```text
stage.thumbnail(): Promise<string>
```

## Parameters

None.

## Return value and behavior

Returns a 320 × 180 JPEG data URL or an empty string without a drawable stage. External images must meet browser canvas cross-origin requirements.

## Example

```js
const image = await stage.thumbnail()
console.log(image.slice(0, 24))
```

Use a stage from [createPixiStage](createPixiStage.md). Mount it before displaying a scene.
