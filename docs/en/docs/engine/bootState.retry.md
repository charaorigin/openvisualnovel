---
title: "bootState.retry"
description: "Restart a canceled or retryable startup task."
---

# bootState.retry

[Docs home](../README.md) · [Back to chapter](README.md)

Restart a canceled or retryable startup task.

```text
engine.bootState.retry(): Promise<void>
```

## Parameters

None.

## Return value and behavior

Creates a task only after cancellation or when `error.retryable` is true. Otherwise reuses the original Promise or completes immediately. For scene read failures during play, use [retryScene](retryScene.md).

## Example

```js
const state = engine.bootState.getSnapshot()
if (state.phase === 'cancelled' || state.error?.retryable) {
  await engine.bootState.retry()
}
```

Create the `engine` in this example with [createEngine](createEngine.md).
