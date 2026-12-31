---
title: "session.after"
description: "Run a callback once after a delay."
---

# session.after

[Docs home](../README.md) · [Back to chapter](README.md)

Run a callback once after a delay.

```text
session.after(callback, ms): Cancel
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `callback` | `()=>void` | Callback to run when the timer expires |
| `ms` | `number` | Delay in milliseconds |

## Return value and behavior

Returns a cancel function. Disposal cancels pending timers.

## Example

```js
const cancel = session.after(() => session.setPhase('ended'), 1000)
```

Get session from `createRuntime(session)` in the [managed createEngine overload](createEngine.md).
