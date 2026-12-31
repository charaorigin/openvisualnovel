---
title: "stage.clearTitle"
description: "Remove the title background."
---

# stage.clearTitle

[Docs home](../README.md) · [Back to chapter](README.md)

Remove the title background.

```text
stage.clearTitle(): void
```

## Parameters

None.

## Return value and behavior

Releases the background layer. Check call order because the same layer displays scene backgrounds during play.

## Example

```js
stage.clearTitle()
```

Use a stage from [createPixiStage](createPixiStage.md). Mount it before displaying a scene.
