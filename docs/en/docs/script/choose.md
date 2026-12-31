---
title: "choose · Show or disable choices"
description: "Show or disable choices."
---

# choose · Show or disable choices

[Docs home](../README.md) · [Back to chapter](README.md)

Normal playback and fast-forward both pause for choices. Hidden items retain their original numbers. Always provide at least one unconditional route. See [engine.choose](../engine/choose.md).

## Syntax

```text
choose:text:target|text:target -label=prompt;
choose:(condition)->text:target|[condition]->text:target;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `text` | `string` | Choice text. Escape literal colons and pipes with a backslash |
| `target` | `string` | Local label or scene file ending in .txt |
| `(condition)?` | `expression` | Hide when false |
| `[condition]?` | `expression` | Show but disable when false |
| `label?` | `string` | Choice group title |
| `defaultChoose?` | `number` | Preferred original one-based index in preview mode |

## Example

```openvn
setVar:coins=1;
choose:(coins>0)->Buy a ticket:buy|[coins>=2]->Buy two:pair|Leave:exit -label=How many tickets?;
label:buy;
:One ticket.;
end;
label:pair;
:Two tickets.;
end;
label:exit;
:Come back tomorrow.;
end;
```

Command ID `10`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
