---
title: "submitInput"
description: "校验并提交玩家输入。"
---

# submitInput

[文档首页](../README.md) · [返回本章](README.md)

校验并提交玩家输入。

```text
engine.submitInput(requestId: string, value: string): boolean
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `requestId` | `string` | 当前 input.requestId |
| `value` | `string` | 原始输入，先按脚本规则校验 |

## 返回值与行为

返回 false 时保留当前请求。通过校验后空串回退到 defaultValue，若未设置则写入一个空格。详见 [getUserInput](../script/getUserInput.md)。

## 示例

```js
const input = engine.getSnapshot().input
if (input && !engine.submitInput(input.requestId, '阿禾')) console.warn(input.ruleText)
```

示例中的 `engine` 由 [createEngine](createEngine.md) 创建。
