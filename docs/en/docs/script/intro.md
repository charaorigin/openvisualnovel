---
title: "intro · Center chapter text"
description: "Center chapter text."
---

# intro · Center chapter text

[Docs home](../README.md) · [Back to chapter](README.md)

Both Pixi and DOM clear intro on the next stage commit. Omit -continue to allow manual progression.

## Syntax

```text
intro:first line|second line -duration=milliseconds -continue;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `text` | `string` | Separate lines with pipes |
| `duration?` | `number` | Effect duration in milliseconds, default 0 |
| `continue?` | `boolean` | Continue after the effect |
| `nobreak?` | `boolean` | Prevent early completion of the current batch |

## Example

```openvn
intro:Chapter One|The Last Train -duration=1500 -continue;
:The platform is deserted.;
```

Command ID `7`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
