---
title: "setTextbox · 隐藏或恢复对白框"
description: "隐藏或恢复对白框。"
---

# setTextbox · 隐藏或恢复对白框

[文档首页](../README.md) · [返回本章](README.md)

改变舞台的 isDisableTextbox。隐藏期间仍可执行对白，恢复前不要依赖玩家点击对白框。

## 写法

```text
setTextbox:hide -next;
setTextbox:show -next;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `状态` | `string` | hide 隐藏，其他值恢复，建议写 show |

## 示例

```openvn
setTextbox:hide -next;
wait:800;
setTextbox:show -next;
夏:你听到了吗？;
```

指令编号 `24`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
