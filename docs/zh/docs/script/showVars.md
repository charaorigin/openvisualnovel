---
title: "showVars · 查看当前变量"
description: "查看当前变量。"
---

# showVars · 查看当前变量

[文档首页](../README.md) · [返回本章](README.md)

将合并后的变量序列化成 JSON，以“展示变量”为说话人。适合检查变量覆盖，发布前删除调试行。

## 写法

```text
showVars;
```

## 参数

没有专用参数。

## 示例

```openvn
setVar:ticket=true;
showVars;
```

指令编号 `20`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
