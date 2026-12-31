---
title: "end · End the current story"
description: "End the current story."
---

# end · End the current story

[Docs home](../README.md) · [Back to chapter](README.md)

Enters ended and stops fast-forward and autoplay. This ends the entire story even inside a subscene. Use [return](return.md) to resume the caller.

## Syntax

```text
end;
```

## Parameters

No command-specific arguments.

## Example

```openvn
:The platform lights went out.;
end;
```

Command ID `11`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
