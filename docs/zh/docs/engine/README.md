---
title: "Engine · 剧情与存档"
description: "创建会话、读取快照、驱动剧情并管理存档和资源。"
---

# Engine · 剧情与存档

[文档首页](../README.md)

此 API 参考适用于将剧情引擎嵌入自有应用的开发者。基于默认模板创作作品，请从[模板创作流程](../guide/README.md)开始。CLI 创建的项目已提供 `@charaorigin/openvn-engine`，浏览器适配器位于 `/browser`。示例中的 `engine` 指同一会话，按页面前提先创建或启动。

启动状态和剧情状态分开订阅。`bootState` 从 idle 到 ready 时，游戏进入 title。`start()` 后进入 playing，直到 end 或顶层文件结束。跨文件跳转先设置 busy，失败详情在游戏快照 error。浏览器播放器还需接入舞台、媒体与持久化。

## 创建与启动

- [`createEngine`](createEngine.md)　创建剧情会话或托管自定义运行时
- [`boot`](boot.md)　读取配置、玩家数据和入口场景
- [`bootState.getSnapshot`](bootState.getSnapshot.md)　读取启动进度
- [`bootState.subscribe`](bootState.subscribe.md)　监听初始化和分包加载进度
- [`bootState.cancel`](bootState.cancel.md)　中止正在运行的启动任务
- [`bootState.retry`](bootState.retry.md)　重新执行已取消或可重试的启动任务
- [`start`](start.md)　从标题进入第一段剧情
- [`dispose`](dispose.md)　结束会话并释放资源

## 剧情与交互

- [`setLanguage`](setLanguage.md)　在当前剧情位置切换语言
- [`getSnapshot`](getSnapshot.md)　获取当前只读游戏画面
- [`subscribe`](subscribe.md)　订阅游戏快照变化
- [`advance`](advance.md)　手动推进一句或补全当前演出
- [`choose`](choose.md)　提交当前选择
- [`submitInput`](submitInput.md)　校验并提交玩家输入
- [`retryScene`](retryScene.md)　重试最近失败的场景读取
- [`idle`](idle.md)　等待连续场景切换和后台存储写入
- [`setAuto`](setAuto.md)　切换自动播放
- [`setFast`](setFast.md)　切换快进
- [`previewScene`](previewScene.md)　从指定行预览编辑中的场景

## 存档与玩家数据

- [`save`](save.md)　把当前进度写入普通档位
- [`load`](load.md)　读取普通存档
- [`listSaves`](listSaves.md)　列出普通存档摘要
- [`quickSave`](quickSave.md)　覆盖独立的快速存档
- [`quickLoad`](quickLoad.md)　恢复最近一次快存
- [`clearQuickSave`](clearQuickSave.md)　删除当前作品的快存
- [`clearSaves`](clearSaves.md)　删除当前作品的全部普通档位
- [`saveNode`](saveNode.md)　解锁流程图节点并保存进度
- [`loadNode`](loadNode.md)　恢复流程图节点进度
- [`unlockedNodes`](unlockedNodes.md)　列出已解锁节点
- [`getBacklog`](getBacklog.md)　取得最近的对白检查点
- [`rewind`](rewind.md)　回溯到一条对白
- [`getPlayerData`](getPlayerData.md)　读取跨档玩家数据
- [`updateOptions`](updateOptions.md)　合并并持久化玩家选项
- [`memoryStorage`](memoryStorage.md)　创建独立内存存储
- [`indexedStorage`](indexedStorage.md)　把存档和选项保存在浏览器 IndexedDB

## 资源和浏览器

- [`indexedPackCache`](indexedPackCache.md)　创建资源分包缓存
- [`createBrowserResources`](createBrowserResources.md)　从浏览器加载并校验资源包
- [`parseManifest`](parseManifest.md)　验证资源清单结构和上限
- [`createPackSource`](createPackSource.md)　为自定义下载和缓存驱动创建资源提供者
- [`catalog.has`](catalog.has.md)　判断资源是否存在
- [`catalog.readText`](catalog.readText.md)　读取目录中的文本资源
- [`catalog.readJson`](catalog.readJson.md)　解析目录中的 JSON 文件
- [`catalog.acquireUrl`](catalog.acquireUrl.md)　为图片或媒体取得临时 URL

## 指令、驱动与异常

- [`definitions`](definitions.md)　读取指令原始定义表
- [`dialogDuration`](dialogDuration.md)　计算逐字显示所需毫秒数
- [`BootError`](BootError.md)　表示启动阶段的异常
- [`SaveError`](SaveError.md)　区分存档失败原因
- [`commands`](commands.md)　查询引擎指令表和默认推进方式
- [`drivers`](drivers.md)　对接舞台和媒体驱动

## 存储驱动

- [`storage.getItem`](storage.getItem.md)　读取一个存储键
- [`storage.setItem`](storage.setItem.md)　写入键值
- [`storage.keys`](storage.keys.md)　列出存储中的字符串键
- [`storage.removeItem`](storage.removeItem.md)　移除指定键

## 启动任务与资源生命周期

- [`task.onCancel`](task.onCancel.md)　为启动过程登记清理动作
- [`task.assertCurrent`](task.assertCurrent.md)　检查启动任务是否仍有效
- [`task.report`](task.report.md)　报告当前启动阶段进度
- [`source.mount`](source.mount.md)　按启动任务挂载资源目录
- [`catalog.activate`](catalog.activate.md)　把准备好的分包版本标记为活动版本
- [`catalog.dispose`](catalog.dispose.md)　释放自行挂载的目录
- [`lease.release`](lease.release.md)　归还资源 URL
- [`cache.read`](cache.read.md)　按缓存键读取分包文件
- [`cache.write`](cache.write.md)　保存校验完成的分包文件
- [`cache.activate`](cache.activate.md)　记录作品当前资源版本

## 自定义运行时

- [`session.replaceStage`](session.replaceStage.md)　替换计算中的舞台
- [`session.commitStage`](session.commitStage.md)　提交计算结果
- [`session.setPhase`](session.setPhase.md)　改变托管游戏阶段
- [`session.after`](session.after.md)　在指定延迟后执行一次回调
- [`session.every`](session.every.md)　定期执行托管回调
- [`session.onDispose`](session.onDispose.md)　登记会话销毁回调
- [`session.enqueueWrite`](session.enqueueWrite.md)　串行执行异步写入
- [`session.createEvent`](session.createEvent.md)　建立当前会话的事件通道
