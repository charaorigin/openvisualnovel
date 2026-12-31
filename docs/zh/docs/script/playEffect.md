---
title: "playEffect · 播放音效"
description: "播放音效。"
---

# playEffect · 播放音效

[文档首页](../README.md) · [返回本章](README.md)

先准备 vocal/bell.ogg。并发音效要使用不同 id。对白语音使用 voice 轨道。

## 写法

```text
playEffect:文件 -id=标识;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `文件` | `string` | vocal/ 下的音频，none 停止同一轨道 |
| `volume?` | `number` | 音量百分比，默认 100，模板限制为 0 到 100 |
| `id?` | `string` | 音轨标识，省略为空串，同命令同 id 相互替换 |
| `loop?` | `boolean` | 是否循环，默认 false |

## 示例

```openvn
playEffect:bell.ogg -id=bell -volume=70;
:发车铃响了。;
```

指令编号 `26`。解析时默认带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
