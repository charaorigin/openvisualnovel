---
title: "save"
description: "把当前进度写入普通档位。"
---

# save

[文档首页](../README.md) · [返回本章](README.md)

把当前进度写入普通档位。

```text
engine.save(slot: number): Promise<void>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `slot` | `number` | 从 0 开始的非负安全整数 |

## 返回值与行为

同号档位会被覆盖。需要已经开始游戏且未在切场、无剧情错误。包含舞台、场景栈、待处理请求和回看历史。配置 thumbnail 时尝试保存截图。

## 示例

```js
await engine.save(0)
console.log(await engine.listSaves())
```

使用已启动的 [engine](createEngine.md)。浏览器持久化见 [indexedStorage](indexedStorage.md)。
