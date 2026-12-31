---
title: "subscribe"
description: "Subscribe to game snapshot changes."
---

# subscribe

[Docs home](../README.md) · [Back to chapter](README.md)

Subscribe to game snapshot changes.

```text
engine.subscribe(listener: () => void): Cancel
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `listener` | `()=>void` | Called synchronously when a snapshot is published. Read the new value inside the callback |

## Return value and behavior

Returns an unsubscribe function. Refresh the view in listeners and avoid recursive advances during publication.

## Example

```js
const render = () => console.log(engine.getSnapshot().dialog.join(''))
const off = engine.subscribe(render)
render()
await engine.start()
off()
```

Create the `engine` in this example with [createEngine](createEngine.md).
