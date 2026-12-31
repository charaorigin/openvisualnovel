---
title: "choose"
description: "Submit a choice."
---

# choose

[Docs home](../README.md) · [Back to chapter](README.md)

Submit a choice.

```text
engine.choose(requestId: string, optionId: string): boolean
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `requestId` | `string` | Current choice.requestId. Read it again after loading a save |
| `optionId` | `string` | Current option ID. The visible array index can differ from this ID |

## Return value and behavior

Returns true on acceptance and false for stale requests, disabled options or invalid labels. Use [idle](idle.md) to wait after switching files.

## Example

```js
const choice = engine.getSnapshot().choice
const first = choice?.options.find(option => !option.disabled)
if (first && engine.choose(choice.requestId, first.id)) await engine.idle()
```

Create the `engine` in this example with [createEngine](createEngine.md).
