---
title: "dispose"
description: "End the session and release resources."
---

# dispose

[Docs home](../README.md) · [Back to chapter](README.md)

End the session and release resources.

```text
engine.dispose(): Promise<void>
```

## Parameters

None.

## Return value and behavior

Cleans up listeners, timers, drivers and catalogs and waits for queued writes. Safe to repeat. Create a new engine to start again.

## Example

```js
try {
  await engine.boot()
  await engine.start()
  console.log(engine.getSnapshot().sceneId)
} finally { await engine.dispose() }
```

Create the `engine` in this example with [createEngine](createEngine.md).
