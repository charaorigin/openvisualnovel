---
title: "callScene · Call a subscene with a return value"
description: "Call a subscene with a return value."
---

# callScene · Call a subscene with a return value

[Docs home](../README.md) · [Back to chapter](README.md)

Create `scene/ticket.txt` with `return:price+1;`. This example should show a payment of 4 yuan. Nest up to 64 calls. The caller’s local scope returns when the subscene ends.

## Syntax

```text
callScene:subscene.txt -parameter=value -writeReturnTo=variable;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `filename` | `string` | Path to a .txt file relative to scene/ |
| `parameter?` | `scalar` | Pass as a local variable. Multiple names are allowed |
| `writeReturnTo?` | `string` | Store the return value in this game variable |

## Example

```openvn
callScene:ticket.txt -price=3 -writeReturnTo=paid;
:Paid {paid} yuan.;
```

Command ID `19`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
