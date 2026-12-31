---
title: "bgm · 播放或停止循环音乐"
description: "播放或停止循环音乐。"
---

# bgm · 播放或停止循环音乐

[文档首页](../README.md) · [返回本章](README.md)

先准备有使用权的 station.ogg。模板循环播放，浏览器阻止自动播放时点击“开启声音”。

## 写法

```text
bgm:文件 -volume=音量;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `文件` | `string` | bgm/ 下的音频，none 停止同一轨道 |
| `volume?` | `number` | 音量百分比，默认 100，模板限制为 0 到 100 |
| `id?` | `string` | 音轨标识，省略为空串，同命令同 id 相互替换 |
| `enter?` | `number` | 保存到舞台状态，默认播放器暂未实现淡入 |
| `unlockname?` | `string` | 同时解锁音乐鉴赏 |
| `series?` | `string` | 鉴赏系列 |

## 示例

```openvn
bgm:station.ogg -volume=45;
:站台传来熟悉的旋律。;
bgm:none;
```

指令编号 `3`。解析时默认带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
