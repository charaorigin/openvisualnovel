---
title: "miniAvatar · Store a dialogue portrait"
description: "Store a dialogue portrait."
---

# miniAvatar · Store a dialogue portrait

[Docs home](../README.md) · [Back to chapter](README.md)

The current React text box ignores portraits. This example passes data through `stage.miniAvatar`. Read it in commit on a [custom driver](../engine/drivers.md).

## Syntax

```text
miniAvatar:miniavatar.webp -next;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `file` | `string` | Image under figure/. Use none to clear |

## Example

```openvn
miniAvatar:miniavatar.webp -next;
:Inspect the committed stage.;
```

Command ID `8`. The parser adds `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
