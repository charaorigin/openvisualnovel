---
title: "session.setPhase"
description: "Change the managed game phase."
---

# session.setPhase

[Docs home](../README.md) · [Back to chapter](README.md)

Change the managed game phase.

```text
session.setPhase(phase): void
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `phase` | `string` | title, playing or ended |

## Return value and behavior

Changes are blocked during idle before startup. Leaving playing clears the exposed dialogue and scene ID.

## Example

```js
session.setPhase('ended')
```

Get session from `createRuntime(session)` in the [managed createEngine overload](createEngine.md).
