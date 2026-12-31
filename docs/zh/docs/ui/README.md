---
title: "UI · 原生 DOM 组件"
description: "使用原生 DOM 组件、插槽、存读档控制器及舞台。"
---

# UI · 原生 DOM 组件

[文档首页](../README.md)

[完整示例 · HTML 入口](demo.md) 用一个 `index.html` 串起 DOM 舞台、标题、对白、分支选择和结局。

在 CLI 创建的项目中开发原生界面时，导入 `@charaorigin/openvn-ui/styles.css` 加载默认样式。

先试 [mountSlot](mountSlot.md) 的选择示例。直接创建组件时，传入容器和回调，用 `update(model)` 显示，用 `destroy()` 卸载。插槽更新返回 Promise，内置组件更新同步完成。将引擎的 `view.choice` 交给选择插槽，选择结束时传 null 清空。页面有多个游戏时，每个游戏单独创建 registry。

## 原生屏幕

- [`createTitle`](createTitle.md)　标题
- [`createTextbox`](createTextbox.md)　对白框
- [`createChoices`](createChoices.md)　分支选择
- [`createMenuPanel`](createMenuPanel.md)　菜单导航
- [`createBottomControlPanel`](createBottomControlPanel.md)　底部控制栏
- [`createGlobalDialog`](createGlobalDialog.md)　确认对话框
- [`createSaveSlots`](createSaveSlots.md)　存读档列表
- [`createOptions`](createOptions.md)　设置滑杆
- [`createBacklog`](createBacklog.md)　对白回看
- [`createFlowchart`](createFlowchart.md)　剧情流程图
- [`createExtra`](createExtra.md)　鉴赏列表

## 注册表与插槽

- [`createRegistry`](createRegistry.md)　创建隔离的原生组件注册表
- [`mountSlot`](mountSlot.md)　将注册表中的屏幕挂入容器
- [`registry.register`](registry.register.md)　注册或覆盖一个屏幕工厂
- [`registry.install`](registry.install.md)　批量安装变体
- [`registry.select`](registry.select.md)　选择后续更新使用的变体
- [`registry.resolve`](registry.resolve.md)　查询工厂且不修改选择
- [`slot.update`](slot.update.md)　更新、切换或暂时清空插槽
- [`slot.destroy`](slot.destroy.md)　永久卸载插槽
- [`defaultPreset`](defaultPreset.md)　安装默认屏幕
- [`optionalVariants`](optionalVariants.md)　安装可选外观

## 加载、输入与存档控制

- [`createLanguageSelector`](createLanguageSelector.md)　语言下拉框
- [`createLoading`](createLoading.md)　显示下载进度和重试操作
- [`createInputDialog`](createInputDialog.md)　显示带同步校验的文本输入框
- [`createSaveController`](createSaveController.md)　管理异步存读档与翻页
- [`controller.selectPage`](controller.selectPage.md)　请求指定页
- [`controller.selectSlot`](controller.selectSlot.md)　选择当前页的档位
- [`controller.destroy`](controller.destroy.md)　停止控制器更新

## DOM 舞台

- [`createDomStage`](createDomStage.md)　创建不依赖 React 的 DOM 舞台
- [`stage.mount`](stage.mount.md)　挂载舞台
- [`stage.driver.commit`](stage.driver.commit.md)　提交舞台画面
- [`stage.driver.start`](stage.driver.start.md)　触发一次舞台演出
- [`stage.driver.dispose`](stage.driver.dispose.md)　永久销毁舞台
- [`stage.showTitle`](stage.showTitle.md)　加载标题背景
- [`stage.clearTitle`](stage.clearTitle.md)　移除标题背景
- [`stage.thumbnail`](stage.thumbnail.md)　获取存档缩略图
- [`stage.skip`](stage.skip.md)　立即结束当前换图动画
