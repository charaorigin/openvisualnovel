---
title: "indexedStorage"
description: "把存档和选项保存在浏览器 IndexedDB。"
---

# indexedStorage

[文档首页](../README.md) · [返回本章](README.md)

把存档和选项保存在浏览器 IndexedDB。

```text
indexedStorage(name?: string, table?: string): StorageDriver
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `name?` | `string` | 数据库名，默认 localforage |
| `table?` | `string` | 对象仓库名，默认 keyvaluepairs |

## 返回值与行为

作为 [createEngine](createEngine.md) 的 storage 使用。数据按来源隔离。升级旧项目请保留数据库名、表名和游戏键。

## 示例

```js
import { indexedStorage } from '@charaorigin/openvn-engine/browser'

const storage = indexedStorage()
console.log(await storage.keys())
```
