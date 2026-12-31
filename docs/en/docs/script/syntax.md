---
title: "Lesson 2 · Syntax and shared arguments"
description: "Understand dialogue, comments, continuations, conditions and effect order."
---

# Lesson 2 · Syntax and shared arguments

[Docs home](../README.md) · [Back to chapter](README.md)

Write one command per logical line. Use ASCII colons, spaces, hyphens and semicolons. Commands are case-sensitive. The first unescaped semicolon ends the content and starts a comment. Escape a literal semicolon as `\;`. The exact value `none` parses as empty content.

```openvn
; Standalone comment
Xia:The platform is on the left.; Xia is speaking
Follow me.;
:The lights came on.;
changeFigure:lin.webp -id=guide -left -next;
Xia:Did you see that?;
```

## Content and arguments

Use `command:content -parameter=value -flag;`. Arguments begin at the first space followed by a hyphen. A flag without an equals sign means true. The parser converts true, false and numbers to their corresponding types. Write subtraction as `coins-1` so the minus sign cannot start an argument. A misspelled command can become a speaker name.

| Parameter | Type | Description |
| --- | --- | --- |
| `when?` | `expression` | Run only when the condition is true, such as -when=coins>=2 |
| `next?` | `boolean` | Collect the next line and commit together at the next pause. Some commands enable this by default |
| `continue?` | `boolean` | Resume when the batch finishes. Use for effects without -next |
| `nobreak?` | `boolean` | Block manual and fast-forward completion of the current batch |
| `duration?` | `number` | Effect duration in milliseconds. wait uses its content and say uses textDelay |

Choices, input, jumps and endings keep their own control flow with `-next`. Use `-next=false` to override automatic continuation. Control commands such as label still follow their own rules.

## Variables and conditions

Interpolate with `{variable}`. Escape braces with `\{` and `\}`. Missing variables retain the placeholder. Conditions accept variables, comparisons and logic, such as `-when=coins>=2&&ticket==false`. Arbitrary JavaScript is unsupported. The parser reserves `if` and `chooseLabel`. Write branches using [jumpLabel](jumpLabel.md), [choose](choose.md) and `-when`.

## Wrap long choices

Begin continuation lines with a space followed by a pipe or hyphen. End only the last line with a semicolon. Lines with `-concat` stay separate.

```openvn
choose:Check the time:clock
  |Board the train:board
  -label=Next step;
label:clock;
:Five minutes left.;
end;
label:board;
:The doors closed.;
end;
```

Continue with [Multiple scene files](scenes.md).
