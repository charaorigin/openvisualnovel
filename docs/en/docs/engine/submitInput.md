---
title: "submitInput"
description: "Validate and submit player input."
---

# submitInput

[Docs home](../README.md) · [Back to chapter](README.md)

Validate and submit player input.

```text
engine.submitInput(requestId: string, value: string): boolean
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `requestId` | `string` | Current input.requestId |
| `value` | `string` | Raw input, validated against script rules first |

## Return value and behavior

A false result keeps the request open. After validation an empty string falls back to defaultValue or a single space if unset. See [getUserInput](../script/getUserInput.md).

## Example

```js
const input = engine.getSnapshot().input
if (input && !engine.submitInput(input.requestId, 'Ahe')) console.warn(input.ruleText)
```

Create the `engine` in this example with [createEngine](createEngine.md).
