---
title: "advance"
description: "Advance one line or finish the current effect."
---

# advance

[Docs home](../README.md) · [Back to chapter](README.md)

Advance one line or finish the current effect.

```text
engine.advance(): void
```

## Parameters

None.

## Return value and behavior

Finishes skippable effects first. Normal progression is blocked by choices, input, uninterruptible effects, loading, errors and any phase other than playing.

## Example

```js
engine.advance()
await engine.idle()
console.log(engine.getSnapshot().dialog)
```

Create the `engine` in this example with [createEngine](createEngine.md).
