---
title: "setLanguage"
description: "Switch languages at the current story position."
---

# setLanguage

[Docs home](../README.md) · [Back to chapter](README.md)

Switch languages at the current story position.

```text
engine.setLanguage(code: string): Promise<void>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `code` | `string` | Must exactly match a code in the original languages list |
| `languages[].code` | `string` | Unique nonempty code set in createEngine |
| `languages[].label` | `string` | Nonempty name shown in the selector |
| `languages[].sceneDir?` | `string` | Translation folder relative to scene/. Omit for the original directory |

## Return value and behavior

Success updates `engine.getSnapshot().language`. The engine rebuilds current dialogue and pending choices or input in the new language without replaying earlier commands. Read requestId again. Unknown codes, unavailable scenes or mismatched script structure cause rejection.

## Example

```js
import { createEngine } from '@charaorigin/openvn-engine'

const files = new Map([
  ['scene/start.txt', '夏:车来了。;\nend;'],
  ['scene/en/start.txt', 'Xia:The train is here.;\nend;']
])
const engine = createEngine({
  languages: [
    { code: 'zh-CN', label: 'Chinese' },
    { code: 'en', label: 'English', sceneDir: 'en' }
  ],
  source: { async readText(id) { return files.get(id) } }
})
try {
  await engine.boot()
  await engine.start()
  await engine.setLanguage('en')
  console.log(engine.getSnapshot().dialog) // ['The train is here.']
} finally { await engine.dispose() }
```

Keep the same line count, command type on each line and continuation positions. Match choice order and targets, labels, jump and call paths and input variables. Trigger changes with the [React selector](../react/LanguageSelector.md) or [DOM selector](../ui/createLanguageSelector.md).
