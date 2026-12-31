---
title: "previewScene"
description: "Preview a scene from a given line."
---

# previewScene

[Docs home](../README.md) · [Back to chapter](README.md)

Preview a scene from a given line.

```text
engine.previewScene(target: PreviewScene): Promise<void>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `target.sceneName` | `string` | Scene file name |
| `target.sentenceId` | `number` | Zero-based valid statement index |
| `target.content?` | `string` | Override the file contents. Omit to read from disk |
| `target.variables?` | `GameVariables` | Merge into game variables |
| `target.keepStage?` | `boolean` | Keep the existing stage, default false |

## Return value and behavior

Requires `editor: true` at creation and a booted engine. Resets the call stack, stops playback and runs to the next pause. Rejects out-of-range lines. The separate `preview: true` option automates input and choices.

## Example

```js
await engine.previewScene?.({
  sceneName: 'draft.txt', sentenceId: 0,
  content: 'Stationmaster:{name}, keep your ticket safe.;', variables: { name: 'Ahe' }
})
```

Create the `engine` in this example with [createEngine](createEngine.md).
