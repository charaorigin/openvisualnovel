---
title: "getPlayerData"
description: "Read shared player data."
---

# getPlayerData

[Docs home](../README.md) · [Back to chapter](README.md)

Read shared player data.

```text
engine.getPlayerData(): Readonly<PlayerData>
```

## Parameters

None.

## Return value and behavior

Returns a frozen copy. globalGameVar holds globals, scriptManagedGlobalVar tracks script-controlled keys, optionData holds options, appreciationData contains cg and bgm, and readHistory stores per-scene read bitmaps.

## Example

```js
const player = engine.getPlayerData()
console.log(player.optionData.volume, player.appreciationData.cg.map(cg => cg.name))
```

Use a booted [engine](createEngine.md). For browser persistence, see [indexedStorage](indexedStorage.md).
