---
title: "say · Dialogue, narration and continuation"
description: "Dialogue, narration and continuation."
---

# say · Dialogue, narration and continuation

[Docs home](../README.md) · [Back to chapter](README.md)

A line without a colon keeps the previous speaker. A leading colon clears the name. If a name matches a command, use explicit `say` and `-speaker`. The current React player displays plain text.

## Syntax

```text
speaker:Text -vocal=file;
:narration;
say:Text -speaker=speaker;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `text` | `string` | Supports {variable} interpolation |
| `speaker?` | `string` | Speaker, optionally given before the colon |
| `clear?` | `boolean` | Clear the name, overriding speaker |
| `concat?` | `boolean` | Append to the previous line’s segment array |
| `notend?` | `boolean` | Continue automatically after this segment without a separate history entry |
| `vocal?` | `string` | Voice file under vocal/ |
| `nobreak?` | `boolean` | Prevent early completion of the current batch |

## Example

```openvn
Xia:I am alone on the platform.;
A little longer.;
:A whistle sounds in the distance.;
Xia:Listen,  -notend;
say:Here it comes! -concat;
```

Command ID `0`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
