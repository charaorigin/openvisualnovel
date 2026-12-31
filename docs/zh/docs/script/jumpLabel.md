---
title: "jumpLabel · 跳到本场景的标签"
description: "跳到本场景的标签。"
---

# jumpLabel · 跳到本场景的标签

[文档首页](../README.md) · [返回本章](README.md)

找不到标签会设置剧情错误。不要构造没有停顿的死循环，单次连续推进上限为 1000 步。

## 写法

```text
jumpLabel:标识 -when=条件;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `标识` | `string` | 匹配第一个同名 label |
| `when?` | `expression` | 真时跳转，假时顺序执行 |

## 示例

```openvn
setVar:ticket=true;
jumpLabel:board -when=ticket;
:请先买票。;
end;
label:board;
:欢迎乘车。;
```

指令编号 `15`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
