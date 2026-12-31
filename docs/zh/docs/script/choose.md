---
title: "choose · 呈现可见或禁用的选项"
description: "呈现可见或禁用的选项。"
---

# choose · 呈现可见或禁用的选项

[文档首页](../README.md) · [返回本章](README.md)

普通模式等待玩家选择，快进也会停下。隐藏项仍占用原始编号。至少保留一条无条件可用的出路。见 [engine.choose](../engine/choose.md)。

## 写法

```text
choose:文字:目标|文字:目标 -label=提示;
choose:(条件)->文字:目标|[条件]->文字:目标;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `文字` | `string` | 选项文本，字面冒号与竖线前加反斜杠 |
| `目标` | `string` | 本文件 label 或以 .txt 结束的场景文件 |
| `(条件)?` | `expression` | 假时隐藏选项 |
| `[条件]?` | `expression` | 假时显示但禁用 |
| `label?` | `string` | 选项组标题 |
| `defaultChoose?` | `number` | preview 模式优先选择的原始序号，从 1 起算 |

## 示例

```openvn
setVar:coins=1;
choose:(coins>0)->买票:buy|[coins>=2]->买两张:pair|离开:exit -label=怎么买？;
label:buy;
:一张车票。;
end;
label:pair;
:两张车票。;
end;
label:exit;
:明天再来。;
end;
```

指令编号 `10`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
