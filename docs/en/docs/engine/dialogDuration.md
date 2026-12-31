---
title: "dialogDuration"
description: "Calculate text reveal time in milliseconds."
---

# dialogDuration

[Docs home](../README.md) · [Back to chapter](README.md)

Calculate text reveal time in milliseconds.

```text
dialogDuration(text: string, delay: number): number
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `text` | `string` | Newly added dialogue segment |
| `delay` | `number` | Milliseconds per Unicode code point |

## Return value and behavior

Uses Array.from(text).length and clamps negative delays to zero. Combined characters can span several code points. Markup counts too.

## Example

```js
import { dialogDuration } from '@charaorigin/openvn-engine'

console.log(dialogDuration('Go🚂', 30)) // 90
```
