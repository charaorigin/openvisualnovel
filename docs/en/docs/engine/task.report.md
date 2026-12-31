---
title: "task.report"
description: "Report progress for the current startup phase."
---

# task.report

[Docs home](../README.md) · [Back to chapter](README.md)

Report progress for the current startup phase.

```text
task.report(progress: Progress): void
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `phase` | `Phase` | Startup phase such as download or initialize |
| `completed` | `number` | Completed amount |
| `total?` | `number` | Total, omit if unknown |
| `unit?` | `string` | bytes, files or packs |
| `packId?` | `string` | Current pack ID |

## Return value and behavior

Updates [bootState](bootState.getSnapshot.md). Ignores progress from stale and canceled tasks.

## Example

```js
task.report({ phase: 'initialize', completed: 1, total: 2, unit: 'files' })
```

Use this example inside prepareTitle(catalog, task) in [createEngine](createEngine.md) or a custom startup driver.
