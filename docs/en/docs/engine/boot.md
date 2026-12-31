---
title: "boot"
description: "Read configuration, player data and the entry scene."
---

# boot

[Docs home](../README.md) · [Back to chapter](README.md)

Read configuration, player data and the entry scene.

```text
engine.boot(): Promise<void>
```

## Parameters

None.

## Return value and behavior

On success, startup reaches `ready` and the game enters `title`. Concurrent calls share the task. On rejection, check [bootState.getSnapshot](bootState.getSnapshot.md). Cancellation also ends the wait, so check the phase before starting.

## Example

```js
await engine.boot()
if (engine.bootState.getSnapshot().phase === 'ready') await engine.start()
```

Create the `engine` in this example with [createEngine](createEngine.md).
