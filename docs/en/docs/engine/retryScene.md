---
title: "retryScene"
description: "Retry the last failed scene read."
---

# retryScene

[Docs home](../README.md) · [Back to chapter](README.md)

Retry the last failed scene read.

```text
engine.retryScene(): Promise<void>
```

## Parameters

None.

## Return value and behavior

Replays the last scene transfer and waits for completion. Resolves immediately if none is pending. Another read failure updates error in the snapshot. Fix script execution errors in the script.

## Example

```js
await engine.retryScene()
if (engine.getSnapshot().error) console.warn(engine.getSnapshot().error)
```

Create the `engine` in this example with [createEngine](createEngine.md).
