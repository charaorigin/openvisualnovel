---
title: "第二课 · 语法与通用参数"
description: "了解对白、注释、续行、条件与演出的执行顺序。"
---

# 第二课 · 语法与通用参数

[文档首页](../README.md) · [返回本章](README.md)

每个逻辑行只写一条指令。使用英文冒号、空格、短横线和分号。命令区分大小写。首个未转义英文分号结束正文，之后是注释。正文里的英文分号写作 `\;`。正文恰为 `none` 会被解析为空内容。

```openvn
; 独占一行的注释
夏:站台在左边。; 说话人是夏
请跟我来。;
:灯亮了。;
changeFigure:lin.webp -id=guide -left -next;
夏:看到了吗？;
```

## 内容与参数

格式是 `命令:内容 -参数=值 -开关;`。从第一个“空格加短横线”起解析参数。没有等号的开关等价于 true。字符串 true、false 和数字会转换成对应类型。表达式建议把减法写为 `coins-1`，避免空格加减号被当作新参数。拼错命令名可能变成说话人。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `when?` | `expression` | 条件为真才执行该行，例如 -when=coins>=2 |
| `next?` | `boolean` | 普通演出继续收集下一句，在下一个停顿一起提交，部分指令默认开启 |
| `continue?` | `boolean` | 等当前批次演出完成后继续，适用于不带 -next 的演出 |
| `nobreak?` | `boolean` | 阻止手动或快进提前结算当前批次 |
| `duration?` | `number` | 普通演出计时，单位毫秒。wait 用正文，say 按 textDelay 计时 |

`-next` 无法代替选择、输入、跳转和结束的专用流程。默认连读的指令可用 `-next=false` 覆盖自动参数，但 label 等控制指令仍按自身规则执行。

## 变量与条件

用 `{变量名}` 插值，转义花括号写 `\{` 和 `\}`。不存在的变量保留原占位符。条件直接写变量名、比较和逻辑运算，如 `-when=coins>=2&&ticket==false`。不要在表达式中写任意 JavaScript。`if` 和 `chooseLabel` 仅在解析器配置中保留，剧情请用 [jumpLabel](jumpLabel.md)、[choose](choose.md) 与 `-when`。

## 长选项换行

续行开头先写空格再写竖线或减号，只在最后一行写分号。含 `-concat` 的行不会自动合并。

```openvn
choose:看表:clock
  |上车:board
  -label=下一步;
label:clock;
:还有五分钟。;
end;
label:board;
:车门关了。;
end;
```

下一课看[多文件场景](scenes.md)。
