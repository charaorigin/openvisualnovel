---
title: "setFast"
description: "Toggle fast-forward."
---

# setFast

[Docs home](../README.md) · [Back to chapter](README.md)

Toggle fast-forward.

```text
engine.setFast(enabled: boolean): void
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `enabled` | `boolean` | true enables fast-forward, false stops it |

## Return value and behavior

Turns off autoplay when enabled. Tries to finish effects or advance every 45 ms. Choices and input still require submission.

## Example

```js
engine.setFast(true)
console.log(engine.getSnapshot().fast)
engine.setFast(false)
```

Create the `engine` in this example with [createEngine](createEngine.md).
