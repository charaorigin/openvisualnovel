---
title: "session.onDispose"
description: "Register a session cleanup callback."
---

# session.onDispose

[Docs home](../README.md) · [Back to chapter](README.md)

Register a session cleanup callback.

```text
session.onDispose(cleanup): Cancel
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `cleanup` | `()=>void` | Synchronous cleanup |

## Return value and behavior

Returns an unregister function. Runs immediately if the session is already disposed.

## Example

```js
const off = session.onDispose(() => console.log('Session ended'))
```

Get session from `createRuntime(session)` in the [managed createEngine overload](createEngine.md).
