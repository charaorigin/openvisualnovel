---
title: "jumpLabel · Jump to a label in this scene"
description: "Jump to a label in this scene."
---

# jumpLabel · Jump to a label in this scene

[Docs home](../README.md) · [Back to chapter](README.md)

A missing label sets a story error. Avoid infinite loops without pauses. Each uninterrupted run is limited to 1000 steps.

## Syntax

```text
jumpLabel:id -when=condition;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `id` | `string` | Match the first label with this name |
| `when?` | `expression` | Jump if true, otherwise continue in order |

## Example

```openvn
setVar:ticket=true;
jumpLabel:board -when=ticket;
:Please buy a ticket first.;
end;
label:board;
:Welcome aboard.;
```

Command ID `15`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
