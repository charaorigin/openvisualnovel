---
title: "end · 结束本次剧情"
description: "结束本次剧情。"
---

# end · 结束本次剧情

[文档首页](../README.md) · [返回本章](README.md)

进入 ended 阶段，停止快进和自动播放。在被调用的子场景也会结束整个剧情。若只需回到调用者，请用 [return](return.md)。

## 写法

```text
end;
```

## 参数

没有专用参数。

## 示例

```openvn
:站台的灯熄灭了。;
end;
```

指令编号 `11`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
