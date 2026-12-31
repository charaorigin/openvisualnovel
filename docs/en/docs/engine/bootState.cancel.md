---
title: "bootState.cancel"
description: "Cancel the current startup task."
---

# bootState.cancel

[Docs home](../README.md) · [Back to chapter](README.md)

Cancel the current startup task.

```text
engine.bootState.cancel(): void
```

## Parameters

None.

## Return value and behavior

Calls cancellation handlers and enters `cancelled`. Does nothing without an active task. You can call [retry](bootState.retry.md).

## Example

```js
const pending = engine.boot()
engine.bootState.cancel()
await pending
```

Create the `engine` in this example with [createEngine](createEngine.md).
