---
title: "label · Mark a position in a scene"
description: "Mark a position in a scene."
---

# label · Mark a position in a scene

[Docs home](../README.md) · [Back to chapter](README.md)

Labels allow execution to continue from above without pausing. End each branch with jumpLabel to rejoin the story or end to finish.

## Syntax

```text
label:id;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `id` | `string` | Unique within the scene. Avoid dots and spaces |

## Example

```openvn
jumpLabel:gate;
:This line is skipped.;
label:gate;
:Tickets, please.;
```

Command ID `14`. The parser adds `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
