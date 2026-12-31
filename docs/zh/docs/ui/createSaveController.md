---
title: "createSaveController"
description: "管理异步存读档与翻页。"
---

# createSaveController

[文档首页](../README.md) · [返回本章](README.md)

管理异步存读档与翻页。

```text
createSaveController(options): SaveController
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `mode` | `string` | save 或 load |
| `pageSize?` | `number` | 每页档位数，默认 10，请传正整数 |
| `list` | `(page,pageSize)=>Promise<Summary[]>` | 读取摘要，允许返回全部档位 |
| `select` | `(slot:number)=>Promise<void>` | 执行读写 |
| `render` | `(model)=>void` | 刷新 [createSaveSlots](createSaveSlots.md) 模型 |

## 返回值与行为

返回 selectPage、selectSlot 和 destroy。会先渲染 busy，写入后刷新列表。错误转为 model.error，过期请求不会覆盖最新页面。

## 示例

```js
import { createSaveController, createSaveSlots } from '@charaorigin/openvn-ui'

export function showSaves(root, engine) {
  const controller = createSaveController({
    mode: 'save', pageSize: 10,
    list: () => engine.listSaves(),
    select: slot => engine.save(slot),
    render: model => grid.update(model)
  })
  const grid = createSaveSlots(root, controller)
  void controller.selectPage(1)
  return () => { controller.destroy(); grid.destroy() }
}
```
