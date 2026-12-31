---
title: "React · 组件与 Pixi 舞台"
description: "将剧情引擎接入 React 18，使用屏幕组件、Hooks 和 Pixi 舞台。"
---

# React · 组件与 Pixi 舞台

[文档首页](../README.md)

[完整示例 · React 入口](demo.md) 提供 `index.html` 和 `src/main.react.tsx`，演示如何挂载 Pixi 舞台、显示分支选项并在结局返回标题。

此页面介绍如何在自有 React 18 应用中使用 `@charaorigin/openvn-react`。下例使用内存剧本和内置屏幕，在有 `<div id="root"></div>` 的 Vite 页面中运行。基于默认模板调整作品界面，请先看[界面与玩家开发](../guide/development.md)。

```tsx
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { createEngine } from '@charaorigin/openvn-engine'
import { GameProvider, GameScreens, createScreenRegistry } from '@charaorigin/openvn-react'
import { defaultPreset, optionalVariants } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

const engine = createEngine({
  source: { async readText() { return '夏:快上车。;\nend;' } }
})
const registry = createScreenRegistry()
registry.install(defaultPreset)
registry.install(optionalVariants)
registry.select('textbox', 'classic')
const root = createRoot(document.getElementById('root')!)
flushSync(() => root.render(
  <GameProvider engine={engine} registry={registry} options={{ title: '末班车' }}>
    <GameScreens />
  </GameProvider>
))
void engine.boot().catch(console.error)

export async function close() {
  root.unmount()
  await engine.dispose()
}
```

独立屏幕示例直接传入 model 与 actions，便于调试外观。接入游戏时用注册表切换变体。要显示图片和天气，参考 [Pixi](createPixiStage.md) 与作品入口 `src/main.react.tsx`，并在启动前挂载舞台。

## 接入与布局

- [`LanguageSelector`](LanguageSelector.md)　语言下拉框
- [`GameProvider`](GameProvider.md)　为子组件提供会话、注册表与菜单状态
- [`GameScreens`](GameScreens.md)　组合默认游戏界面
- [`ScreenSlot`](ScreenSlot.md)　按插槽名绑定状态和操作
- [`Loading`](Loading.md)　显示启动进度与恢复按钮
- [`InputDialog`](InputDialog.md)　处理剧本要求的文本输入
- [`StageView`](StageView.md)　管理舞台的挂载和卸载
- [`VideoOverlay`](VideoOverlay.md)　显示自动播放的视频

## Hooks

- [`useGameUI`](useGameUI.md)　控制面板和模态框
- [`useEngine`](useEngine.md)　取得当前 GameSession
- [`useGameSnapshot`](useGameSnapshot.md)　订阅剧情视图
- [`useBootState`](useBootState.md)　订阅启动状态
- [`useLabels`](useLabels.md)　读取本地化标签

## 注册表与插槽

- [`defaultPreset`](defaultPreset.md)　安装默认屏幕
- [`optionalVariants`](optionalVariants.md)　安装可选外观
- [`minimalPreset`](minimalPreset.md)　只安装对白与选择
- [`createScreenRegistry`](createScreenRegistry.md)　创建 React 屏幕注册表
- [`defaultVariants`](defaultVariants.md)　查看每个插槽的回退变体
- [`registry.install`](registry.install.md)　批量安装 React 屏幕
- [`registry.register`](registry.register.md)　注册 React 屏幕
- [`registry.select`](registry.select.md)　按优先级切换变体
- [`registry.load`](registry.load.md)　异步加载屏幕和样式
- [`registry.slot`](registry.slot.md)　取得某个插槽的独立操作接口
- [`slot.getSnapshot`](slot.getSnapshot.md)　读取生效中的屏幕
- [`slot.fallback`](slot.fallback.md)　读取内置默认名对应的条目
- [`slot.has`](slot.has.md)　检查静态注册项
- [`slot.subscribe`](slot.subscribe.md)　监听当前条目变化
- [`slot.retry`](slot.retry.md)　重试失败的变体加载

## 插槽方法

- [`slot.register`](slot.register.md)　向当前插槽注册组件
- [`slot.select`](slot.select.md)　选择当前插槽的变体
- [`slot.load`](slot.load.md)　异步载入当前插槽的变体

## 界面操作

- [`ui.open`](ui.open.md)　显示菜单面板
- [`ui.close`](ui.close.md)　关闭菜单面板
- [`ui.showDialog`](ui.showDialog.md)　显示或关闭确认框
- [`ui.run`](ui.run.md)　执行操作并向玩家展示异常
- [`ui.report`](ui.report.md)　在当前玩家内显示错误

## 屏幕组件 · 标题

- [`TitleScreen`](TitleScreen.md)　默认标题
- [`TitleClassic`](TitleClassic.md)　经典标题
- [`TitleEditorialRight`](TitleEditorialRight.md)　右侧标题菜单

## 屏幕组件 · 对白框

- [`TextBoxScreen`](TextBoxScreen.md)　默认对白框
- [`TextBoxBare`](TextBoxBare.md)　简洁对白框
- [`TextBoxBlack`](TextBoxBlack.md)　黑色对白框
- [`TextBoxClassic`](TextBoxClassic.md)　经典对白框

## 屏幕组件 · 分支选择

- [`ChooseScreen`](ChooseScreen.md)　默认选项
- [`ChooseSleekDark`](ChooseSleekDark.md)　深色选项
- [`CardChoices`](CardChoices.md)　编号卡片选项

## 屏幕组件 · 菜单导航

- [`MenuPanelScreen`](MenuPanelScreen.md)　菜单导航

## 屏幕组件 · 底部控制栏

- [`BottomControlPanelScreen`](BottomControlPanelScreen.md)　底部控制栏

## 屏幕组件 · 确认对话框

- [`GlobalDialogScreen`](GlobalDialogScreen.md)　确认对话框

## 屏幕组件 · 存读档列表

- [`SaveGrid2x5`](SaveGrid2x5.md)　网格存档
- [`SaveListVertical`](SaveListVertical.md)　纵向存档
- [`SaveSplitPreview`](SaveSplitPreview.md)　分栏预览存档
- [`LoadGrid2x5`](LoadGrid2x5.md)　网格读档
- [`LoadListVertical`](LoadListVertical.md)　纵向读档
- [`LoadSplitPreview`](LoadSplitPreview.md)　分栏预览读档

## 屏幕组件 · 设置滑杆

- [`OptionsTabbedClassic`](OptionsTabbedClassic.md)　经典设置
- [`OptionsSingleScroll`](OptionsSingleScroll.md)　单页设置

## 屏幕组件 · 对白回看

- [`BacklogScreen`](BacklogScreen.md)　对白回看

## 屏幕组件 · 剧情流程图

- [`FlowchartDefault`](FlowchartDefault.md)　剧情节点列表

## 屏幕组件 · 鉴赏列表

- [`ExtraGalleryClassic`](ExtraGalleryClassic.md)　鉴赏列表
- [`ExtraSplitTabs`](ExtraSplitTabs.md)　按 CG 与 BGM 分类鉴赏

## Pixi 舞台

- [`stage.mount`](stage.mount.md)　挂载舞台
- [`stage.driver.commit`](stage.driver.commit.md)　提交舞台画面
- [`stage.driver.start`](stage.driver.start.md)　触发一次舞台演出
- [`stage.driver.dispose`](stage.driver.dispose.md)　永久销毁舞台
- [`stage.showTitle`](stage.showTitle.md)　加载标题背景
- [`stage.clearTitle`](stage.clearTitle.md)　移除标题背景
- [`stage.thumbnail`](stage.thumbnail.md)　获取存档缩略图
- [`createPixiStage`](createPixiStage.md)　创建 Pixi 图像与天气舞台
