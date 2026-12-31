---
title: "updateOptions"
description: "合并并持久化玩家选项。"
---

# updateOptions

[文档首页](../README.md) · [返回本章](README.md)

合并并持久化玩家选项。

```text
engine.updateOptions(values: Record<string, unknown>): Promise<void>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `values` | `Record<string,unknown>` | 可 JSON 序列化的键值，按顶层键覆盖 |

## 返回值与行为

写入成功后更新 optionData 并调用 onOptionsChanged。宿主负责解释选项，模板识别 volume 和 fontSize。

## 示例

```js
await engine.updateOptions({ volume: 65, fontSize: 110 })
console.log(engine.getPlayerData().optionData)
```

使用已启动的 [engine](createEngine.md)。浏览器持久化见 [indexedStorage](indexedStorage.md)。
