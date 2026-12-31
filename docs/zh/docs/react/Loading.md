---
title: "Loading"
description: "显示启动进度与恢复按钮。"
---

# Loading

[文档首页](../README.md) · [返回本章](README.md)

显示启动进度与恢复按钮。

```text
Loading()
```

## 参数

无。

## 返回值与行为

ready 阶段返回 null。取消后或遇可重试错误时显示重试，加载中可取消。

## 示例

```tsx
import { Loading } from '@charaorigin/openvn-react'

<Loading />
```

放在 [GameProvider](GameProvider.md) 内。若已使用 GameScreens，请避免重复挂载其内部组件。
