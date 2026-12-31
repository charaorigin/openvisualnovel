---
title: "session.enqueueWrite"
description: "Serialize asynchronous writes."
---

# session.enqueueWrite

[Docs home](../README.md) · [Back to chapter](README.md)

Serialize asynchronous writes.

```text
session.enqueueWrite<T>(write: () => Promise<T>): Promise<T>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `write` | `()=>Promise<T>` | Write function that starts after the previous write finishes |

## Return value and behavior

Returns the current result or error. Failures do not block later writes. Disposal waits for queued operations.

## Example

```js
const { memoryStorage } = await import('@charaorigin/openvn-engine')
const storage = memoryStorage()
await session.enqueueWrite(() => storage.setItem('progress', 1))
```

Get session from `createRuntime(session)` in the [managed createEngine overload](createEngine.md).
