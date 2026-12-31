---
title: "changeScene · 切换到另一个文件"
description: "切换到另一个文件。"
---

# changeScene · 切换到另一个文件

[文档首页](../README.md) · [返回本章](README.md)

从目标文件首行开始，不为本次切换保存返回点。路径禁止空段、上下级目录片段、查询串与片段标记。读取失败后可用 [retryScene](../engine/retryScene.md)。

## 写法

```text
changeScene:文件名;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `文件名` | `string` | 相对于 scene/，必须以 .txt 结尾，可含子目录 |

## 示例

```openvn
changeScene:post.txt;
```

指令编号 `9`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
