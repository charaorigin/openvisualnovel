---
title: "session.replaceStage"
description: "Replace the working stage."
---

# session.replaceStage

[Docs home](../README.md) · [Back to chapter](README.md)

Replace the working stage.

```text
session.replaceStage(stage: Stage): void
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `stage` | `Stage` | Same shape as initialStage |

## Return value and behavior

Copies the supplied stage into calculation. Call commitStage to publish it.

## Example

```js
session.replaceStage({ ...session.calculation, showText: 'Departure.' })
session.commitStage('start.txt')
```

Get session from `createRuntime(session)` in the [managed createEngine overload](createEngine.md).
