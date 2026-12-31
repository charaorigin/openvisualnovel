---
title: "界面与玩家开发"
description: "在独立作品项目中配置默认界面、样式并添加作者屏幕。"
---

# 界面与玩家开发

[文档首页](../README.md) · [返回创作流程](README.md)

先按[快速启动](quick-start.md)创建项目。项目已经提供 React + Pixi 玩家、标题、对白框、选项、菜单和存读档界面。只写剧本时无需改动界面代码。要调整外观，可按下面由简到繁的顺序操作。

## 选择内置外观

编辑 `public/game/template/template.json` 中的 `screens` 字段，只改需要替换的插槽。例如：

```json
{
  "screens": {
    "choose": "sleek-dark",
    "textbox": "bare"
  }
}
```

可用屏幕与变体见 [React 屏幕参考](../react/README.md)。只需要调整作品通用样式时，编辑 `public/game/userStyleSheet.css`。

## 添加作者屏幕

无法通过现有外观和样式实现时，在 `public/game/template/screens/<插槽>/<变体名>/` 下添加作者屏幕。每个变体至少包含 `openvn-screen.json` 和入口文件。目录名、插槽名、`variantId` 必须一致，并在清单中提供入口文件和 `api: "react"`。

完整的 React 作者组件示例见[更换默认屏幕或编写作者组件](../openvn/screens.md)。保存后开发服务器会重新准备模板资源并刷新。运行 `openvn build` 前先在本地验证布局和交互。

## 修改作品的玩家代码

如果需要改变启动、舞台或资源装配逻辑，从自己项目的 `src/main.react.tsx` 开始。`openvn dev` 会加载本项目的代码，`openvn typecheck` 可以单独检查类型。

提交作品代码时保留项目的运行脚本、内置依赖、配置和版本锁定文件。不要把改动写入 `dist/`、`.openvn/cache/` 等生成目录。
