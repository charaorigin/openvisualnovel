---
title: "idle"
description: "Wait for scene changes and background writes."
---

# idle

[Docs home](../README.md) · [Back to chapter](README.md)

Wait for scene changes and background writes.

```text
engine.idle(): Promise<void>
```

## Parameters

None.

## Return value and behavior

Useful for synchronizing tests. It skips waiting for player input, animation timers and autoplay. Await explicit save operations separately.

## Example

```js
engine.advance()
await engine.idle()
console.log(engine.getSnapshot().busy)
```

Create the `engine` in this example with [createEngine](createEngine.md).
