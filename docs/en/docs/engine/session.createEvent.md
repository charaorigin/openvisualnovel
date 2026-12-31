---
title: "session.createEvent"
description: "Create a session event channel."
---

# session.createEvent

[Docs home](../README.md) · [Back to chapter](README.md)

Create a session event channel.

```text
session.createEvent<T>(): SessionEvent<T>
```

## Parameters

None.

## Return value and behavior

Returns on, off and emit. Use the same callback reference and channel name with on(callback, id?) and off(callback, id?). emit(message?, id?) delivers synchronously. The default ID is an empty string. Disposal clears listeners.

## Example

```js
const event = session.createEvent()
const receive = message => console.log(message)
event.on(receive, 'station')
event.emit('Arrival', 'station')
event.off(receive, 'station')
```

Get session from `createRuntime(session)` in the [managed createEngine overload](createEngine.md).
