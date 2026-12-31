---
title: "getPlayerData"
description: "读取跨档玩家数据。"
---

# getPlayerData

[文档首页](../README.md) · [返回本章](README.md)

读取跨档玩家数据。

```text
engine.getPlayerData(): Readonly<PlayerData>
```

## 参数

无。

## 返回值与行为

返回冻结副本。globalGameVar 是全局变量，scriptManagedGlobalVar 记录脚本接管的键，optionData 为选项，appreciationData 含 cg、bgm，readHistory 按场景保存已读位图。

## 示例

```js
const player = engine.getPlayerData()
console.log(player.optionData.volume, player.appreciationData.cg.map(cg => cg.name))
```

使用已启动的 [engine](createEngine.md)。浏览器持久化见 [indexedStorage](indexedStorage.md)。
