---
title: "session.every"
description: "Run a recurring managed callback."
---

# session.every

[Docs home](../README.md) · [Back to chapter](README.md)

Run a recurring managed callback.

```text
session.every(callback, ms): Cancel
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `callback` | `()=>void` | Callback on each tick |
| `ms` | `number` | Interval in milliseconds |

## Return value and behavior

Returns a stop function. Disposal stops the timer.

## Example

```js
const stop = session.every(() => console.log(session.fast), 1000)
session.after(stop, 5000)
```

Get session from `createRuntime(session)` in the [managed createEngine overload](createEngine.md).
