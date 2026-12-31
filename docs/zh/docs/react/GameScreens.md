---
title: "GameScreens"
description: "组合默认游戏界面。"
---

# GameScreens

[文档首页](../README.md) · [返回本章](README.md)

组合默认游戏界面。

```text
GameScreens()
```

## 参数

无。

## 返回值与行为

启动前显示加载页。配置语言列表后还会挂载 [LanguageSelector](LanguageSelector.md)。就绪后根据阶段显示标题、对白、选择、控制栏、菜单与输入框，处理键盘推进和切场错误。舞台与结局页由宿主另行挂载。

## 示例

```tsx
import { GameScreens } from '@charaorigin/openvn-react'

<GameScreens />
```

放在 [GameProvider](GameProvider.md) 内。舞台与此组件并列挂载。
