---
title: "stage.driver.dispose"
description: "Permanently dispose of the stage."
---

# stage.driver.dispose

[Docs home](../README.md) · [Back to chapter](README.md)

Permanently dispose of the stage.

```text
stage.driver.dispose()
```

## Parameters

None.

## Return value and behavior

Returns void. Releases images, canvas or DOM nodes. For engine-managed drivers, [dispose](../engine/dispose.md) calls this method.

## Example

```js
stage.driver.dispose()
```

Use a stage from [createPixiStage](createPixiStage.md). Mount it before displaying a scene.
