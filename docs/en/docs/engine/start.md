---
title: "start"
description: "Start the story from the title screen."
---

# start

[Docs home](../README.md) · [Back to chapter](README.md)

Start the story from the title screen.

```text
engine.start(): Promise<void>
```

## Parameters

None.

## Return value and behavior

Requires startup state `ready`. Runs to the first pause and waits for scene changes and background writes. Repeated calls preserve progress.

## Example

```js
await engine.boot()
await engine.start()
console.log(engine.getSnapshot().phase)
```

Create the `engine` in this example with [createEngine](createEngine.md).
