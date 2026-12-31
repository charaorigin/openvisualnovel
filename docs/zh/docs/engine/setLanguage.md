---
title: "setLanguage"
description: "在当前剧情位置切换语言。"
---

# setLanguage

[文档首页](../README.md) · [返回本章](README.md)

在当前剧情位置切换语言。

```text
engine.setLanguage(code: string): Promise<void>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `code` | `string` | 与创建时 languages 中某项 code 完全匹配 |
| `languages[].code` | `string` | 在 createEngine 中设置，唯一且非空 |
| `languages[].label` | `string` | 选择器显示的名称，非空 |
| `languages[].sceneDir?` | `string` | 相对于 scene/ 的译文目录，省略则读取原目录 |

## 返回值与行为

成功后 `engine.getSnapshot().language` 更新。当前对白和等待中的选项或输入会按译文重建，重新读取 requestId。不会重复执行已走过的命令。未知代码、场景不可用或译文结构不匹配会导致拒绝。

## 示例

```js
import { createEngine } from '@charaorigin/openvn-engine'

const files = new Map([
  ['scene/start.txt', '夏:车来了。;\nend;'],
  ['scene/en/start.txt', 'Xia:The train is here.;\nend;']
])
const engine = createEngine({
  languages: [
    { code: 'zh-CN', label: '中文' },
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

原文和译文保持相同行数、同一行的指令类型和续行位置。选择目标与顺序、标签、跳转和调用路径、输入变量也要一致。用 [React 选择器](../react/LanguageSelector.md) 或 [DOM 选择器](../ui/createLanguageSelector.md) 触发切换。
