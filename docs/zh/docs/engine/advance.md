---
title: "advance"
description: "手动推进一句或补全当前演出。"
---

# advance

[文档首页](../README.md) · [返回本章](README.md)

手动推进一句或补全当前演出。

```text
engine.advance(): void
```

## 参数

无。

## 返回值与行为

先结算可跳过的演出。遇到选择、输入、不可中断的演出、加载中、错误或非 playing 阶段时无法普通推进。

## 示例

```js
engine.advance()
await engine.idle()
console.log(engine.getSnapshot().dialog)
```

示例中的 `engine` 由 [createEngine](createEngine.md) 创建。
