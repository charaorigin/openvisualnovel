---
title: "setTextbox · Hide or restore the text box"
description: "Hide or restore the text box."
---

# setTextbox · Hide or restore the text box

[Docs home](../README.md) · [Back to chapter](README.md)

Changes isDisableTextbox on the stage. Dialogue can still run while hidden. Provide another way to advance until the text box returns.

## Syntax

```text
setTextbox:hide -next;
setTextbox:show -next;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `state` | `string` | hide hides the box. Any other value restores it. Use show |

## Example

```openvn
setTextbox:hide -next;
wait:800;
setTextbox:show -next;
Xia:Did you hear that?;
```

Command ID `24`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
