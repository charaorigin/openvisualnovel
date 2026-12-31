---
title: "bootState.getSnapshot"
description: "Read startup progress."
---

# bootState.getSnapshot

[Docs home](../README.md) · [Back to chapter](README.md)

Read startup progress.

```text
engine.bootState.getSnapshot(): BootState
```

## Parameters

None.

## Return value and behavior

Includes `phase` and `completed`, optionally `total`, `unit` (bytes, files or packs), `taskId` and `packId`. On failure, `error` includes at, message and retryable. Units can change between phases.

## Example

```js
const { phase, completed, total, unit } = engine.bootState.getSnapshot()
console.log(phase, total ? completed / total : completed, unit)
```

Create the `engine` in this example with [createEngine](createEngine.md).
