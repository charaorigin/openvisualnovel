---
title: "changeBg · Change the background"
description: "Change the background."
---

# changeBg · Change the background

[Docs home](../README.md) · [Back to chapter](README.md)

Stores the background name in bgName. Pixi scales to cover while preserving aspect ratio. The DOM stage supports fades via duration. Use -next to display it with the next line.

## Syntax

```text
changeBg:filename -next;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `file` | `string` | Image under background/. Use none to clear |
| `duration?` | `number` | Effect duration in milliseconds, default 0 |
| `unlockname?` | `string` | Also unlock the gallery image |
| `series?` | `string` | Gallery series |

## Example

```openvn
changeBg:pier.webp -next;
:It is late at night.;
changeBg:none -next;
:The lights went out.;
```

Command ID `1`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
