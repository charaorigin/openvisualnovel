---
title: "say · 对白、旁白与续写"
description: "对白、旁白与续写。"
---

# say · 对白、旁白与续写

[文档首页](../README.md) · [返回本章](README.md)

无冒号的普通行沿用上次说话人，行首冒号清除名字。说话人如果恰好是命令名，使用显式 `say` 和 `-speaker`。当前 React 玩家显示纯文本。

## 写法

```text
角色名:正文 -vocal=文件;
:旁白;
say:正文 -speaker=角色名;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `正文` | `string` | 可用 {变量} 插值 |
| `speaker?` | `string` | 说话人，可由冒号前的名字提供 |
| `clear?` | `boolean` | 清空姓名，优先于 speaker |
| `concat?` | `boolean` | 追加到上一句的段落数组 |
| `notend?` | `boolean` | 本段演出后自动继续，且不单独记入回看 |
| `vocal?` | `string` | vocal/ 下的语音文件名 |
| `nobreak?` | `boolean` | 不允许玩家提前结束当前批次的演出 |

## 示例

```openvn
夏:站台上只剩我了。;
还要再等一会儿。;
:远处传来汽笛。;
夏:听， -notend;
say:它来了！ -concat;
```

指令编号 `0`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
