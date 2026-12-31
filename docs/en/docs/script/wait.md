---
title: "wait · Wait for a specified time"
description: "Wait for a specified time."
---

# wait · Wait for a specified time

[Docs home](../README.md) · [Back to chapter](README.md)

Advances when the wait ends. Click to skip an ordinary wait. With -next the engine keeps collecting commands, so omit it to separate shots.

## Syntax

```text
wait:milliseconds -nobreak;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `milliseconds` | `number` | Use a nonnegative integer |
| `nobreak?` | `boolean` | Prevent early completion of the current batch |

## Example

```openvn
wait:600 -nobreak;
:The announcement began.;
```

Command ID `33`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
