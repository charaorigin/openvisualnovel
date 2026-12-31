---
title: "task.onCancel"
description: "为启动过程登记清理动作。"
---

# task.onCancel

[文档首页](../README.md) · [返回本章](README.md)

为启动过程登记清理动作。

```text
task.onCancel(callback: Cancel): Cancel
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `()=>void` | 取消任务或初始化失败时执行的清理函数 |

## 返回值与行为

返回注销函数。任务已经取消时立即调用 callback。启动成功时清空取消回调，长期资源另由宿主或目录释放。

## 示例

```js
const abort = new AbortController()
const off = task.onCancel(() => abort.abort())
try {
  const response = await fetch('./content/manifest.json', { signal: abort.signal })
  console.log(await response.json())
} finally { off() }
```

示例位于 [createEngine](createEngine.md) 的 prepareTitle(catalog, task) 或自定义启动驱动内。
