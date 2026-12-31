---
title: "choose"
description: "提交当前选择。"
---

# choose

[文档首页](../README.md) · [返回本章](README.md)

提交当前选择。

```text
engine.choose(requestId: string, optionId: string): boolean
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `requestId` | `string` | 当前 choice.requestId，读档后重新取得 |
| `optionId` | `string` | 当前选项的 id，不能用可见数组下标代替 |

## 返回值与行为

被接受时返回 true。过期请求、禁用选项或无效标签返回 false。切到其他文件后用 [idle](idle.md) 等待。

## 示例

```js
const choice = engine.getSnapshot().choice
const first = choice?.options.find(option => !option.disabled)
if (first && engine.choose(choice.requestId, first.id)) await engine.idle()
```

示例中的 `engine` 由 [createEngine](createEngine.md) 创建。
