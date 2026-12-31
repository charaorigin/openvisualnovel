---
title: "return · Return from a subscene"
description: "Return from a subscene."
---

# return · Return from a subscene

[Docs home](../README.md) · [Back to chapter](README.md)

Put this example in ticket.txt from [callScene](callScene.md). Execution resumes after the calling line. Reaching the end of a subscene returns an empty string. A top-level return ends the story.

## Syntax

```text
return:expression;
return;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `expression?` | `scalar` | Return value, defaults to an empty string |

## Example

```openvn
return:price+1;
```

Command ID `35`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
