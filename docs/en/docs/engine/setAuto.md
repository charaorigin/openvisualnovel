---
title: "setAuto"
description: "Toggle autoplay."
---

# setAuto

[Docs home](../README.md) · [Back to chapter](README.md)

Toggle autoplay.

```text
engine.setAuto(enabled: boolean): void
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `enabled` | `boolean` | true enables autoplay, false stops it |

## Return value and behavior

Applies during interactive play. Enabling autoplay turns off fast-forward. Checks every 900 ms by default, waits for effects and leaves choices to the player.

## Example

```js
engine.setAuto(true)
console.log(engine.getSnapshot().auto)
```

Create the `engine` in this example with [createEngine](createEngine.md).
