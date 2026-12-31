---
title: "miniAvatar · 记录对话头像"
description: "记录对话头像。"
---

# miniAvatar · 记录对话头像

[文档首页](../README.md) · [返回本章](README.md)

当前 React 对白框未读取头像。示例将写入 `stage.miniAvatar`。可在[自定义驱动](../engine/drivers.md)的 commit 中读取。示例值仅演示数据传递。

## 写法

```text
miniAvatar:miniavatar.webp -next;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `文件` | `string` | figure/ 下图片，none 清除 |

## 示例

```openvn
miniAvatar:miniavatar.webp -next;
:观察本次提交的舞台状态。;
```

指令编号 `8`。解析时默认带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
