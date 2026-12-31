---
title: "脚本教程"
description: "从三课分支故事入门，按用途查找脚本指令、参数和示例。"
---

# 脚本教程

[文档首页](../README.md)

第一次创作，先按[快速启动](../guide/quick-start.md)打开示例。建议依次完成以下三课。

1. [写完一段有两条路线的故事](first-story.md)　新建剧本，输入名字，测试分支。
2. [读懂一行脚本](syntax.md)　说明分号、续行、通用参数和演出顺序。
3. [拆分场景与管理资源](scenes.md)　传参、返回和动态图片。

以下按用途列出当前引擎注册的全部指令，包括内部注释标记。每页给出写法、参数和例子。默认模板使用 React 与 Pixi，原生 DOM 舞台的差异在对应页面标出。扩展指令能进入舞台状态或传给宿主，实际效果取决于驱动。

## 对白与节奏

- [`say`](say.md)　对白、旁白与续写
- [`intro`](intro.md)　居中展示章节文字
- [`wait`](wait.md)　等待指定时间
- [`setTextbox`](setTextbox.md)　隐藏或恢复对白框
- [`__commment`](__commment.md)　注释与空行

## 选择、变量与流程

- [`setVar`](setVar.md)　设置变量与作用域
- [`showVars`](showVars.md)　查看当前变量
- [`getUserInput`](getUserInput.md)　询问玩家并校验输入
- [`choose`](choose.md)　呈现可见或禁用的选项
- [`label`](label.md)　标记场景内的位置
- [`jumpLabel`](jumpLabel.md)　跳到本场景的标签
- [`changeScene`](changeScene.md)　切换到另一个文件
- [`callScene`](callScene.md)　调用有返回值的子场景
- [`return`](return.md)　从子场景返回
- [`end`](end.md)　结束本次剧情

## 画面与天气

- [`changeBg`](changeBg.md)　切换背景
- [`changeFigure`](changeFigure.md)　放置和移除立绘
- [`changeFigureDiff`](changeFigureDiff.md)　替换同一角色的差分图
- [`pixiPerform`](pixiPerform.md)　开启天气粒子
- [`pixiInit`](pixiInit.md)　清空全部天气图层
- [`setTransform`](setTransform.md)　改变 DOM 图层位置与透明度

## 声音、视频与鉴赏

- [`bgm`](bgm.md)　播放或停止循环音乐
- [`playEffect`](playEffect.md)　播放音效
- [`playVideo`](playVideo.md)　播放视频片段
- [`unlockBgm`](unlockBgm.md)　解锁音乐鉴赏
- [`unlockCg`](unlockCg.md)　解锁图片鉴赏

## 需宿主配合的扩展

- [`miniAvatar`](miniAvatar.md)　记录对话头像
- [`filmMode`](filmMode.md)　记录电影模式
- [`character`](character.md)　记录角色信息
- [`setFilter`](setFilter.md)　记录滤镜
- [`setTransition`](setTransition.md)　记录转场配置
- [`setAnimation`](setAnimation.md)　记录动画
- [`setComplexAnimation`](setComplexAnimation.md)　记录复合动画
- [`setTempAnimation`](setTempAnimation.md)　记录临时动画
- [`applyStyle`](applyStyle.md)　记录样式设置
- [`callSteam`](callSteam.md)　请求解锁 Steam 成就
