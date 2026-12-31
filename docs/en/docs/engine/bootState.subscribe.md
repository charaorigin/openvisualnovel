---
title: "bootState.subscribe"
description: "Track initialization and pack loading."
---

# bootState.subscribe

[Docs home](../README.md) · [Back to chapter](README.md)

Track initialization and pack loading.

```text
engine.bootState.subscribe(listener: () => void): Cancel
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `listener` | `()=>void` | Called without arguments on updates |

## Return value and behavior

Returns an unsubscribe function. Read the current progress explicitly for an initial value.

## Example

```js
const log = () => console.log(engine.bootState.getSnapshot().phase)
const off = engine.bootState.subscribe(log)
log()
try { await engine.boot() } finally { off() }
```

Create the `engine` in this example with [createEngine](createEngine.md).
