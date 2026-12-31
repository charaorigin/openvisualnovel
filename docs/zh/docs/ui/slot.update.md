---
title: "slot.update"
description: "更新、切换或暂时清空插槽。"
---

# slot.update

[文档首页](../README.md) · [返回本章](README.md)

更新、切换或暂时清空插槽。

```text
slot.update(model, variant?): Promise<void>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `model` | `object\|Array\|null` | 目标屏幕的数据，null 卸载当前内容 |
| `variant?` | `string` | 仅本次使用的变体名 |

## 返回值与行为

同一工厂且模型引用未变时跳过更新。换变体失败会拒绝并保留原屏幕。选择和确认框卸载时尝试恢复焦点。

## 示例

```js
await slot.update({ requestId: 'q2', label: '路线', options: [
  { id: '2', text: '离开', disabled: false }
] }, 'default')
await slot.update(null)
```

沿用 [mountSlot](mountSlot.md) 的 choose 插槽。
