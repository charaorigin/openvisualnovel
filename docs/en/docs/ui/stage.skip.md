---
title: "stage.skip"
description: "Finish the current image transition."
---

# stage.skip

[Docs home](../README.md) · [Back to chapter](README.md)

Finish the current image transition.

```text
stage.skip(): void
```

## Parameters

None.

## Return value and behavior

Finish the current animation and signal completion. Call the engine’s advance separately.

## Example

```js
stage.skip()
```

Use a stage from [createDomStage](createDomStage.md). Mount it before displaying a scene.
