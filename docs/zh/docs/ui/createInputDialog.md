---
title: "createInputDialog"
description: "显示带同步校验的文本输入框。"
---

# createInputDialog

[文档首页](../README.md) · [返回本章](README.md)

显示带同步校验的文本输入框。

```text
createInputDialog(root, actions): Component
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `request.language?` | `string` | 内置标签语言，en 和 en-* 使用英文，其他值使用中文 |
| `request.labels?` | `Record<string,string>` | 覆盖内置标签中的个别文字 |
| `root` | `HTMLElement` | 已连接到页面的容器 |
| `actions.submitInput` | `(requestId,value)=>boolean` | 接收两个字符串，返回 false 表示拒绝 |
| `request.requestId` | `string` | 本次输入的唯一标识 |
| `request.title` | `string` | 问题文字 |
| `request.defaultValue?` | `string` | 初始内容，默认空串 |
| `request.buttonText` | `string` | 提交按钮文案 |
| `request.ruleText?` | `string` | 校验失败提示，默认“输入不符合要求” |

## 返回值与行为

返回 update(request) 和 destroy()。相同 requestId 不重置输入。提交成功后由宿主关闭，输入法组词期间忽略回车。

## 示例

```js
import { createInputDialog } from '@charaorigin/openvn-ui'
const dialog = createInputDialog(document.body, {
  submitInput(id, value) {
    if (!value.trim()) return false
    console.log(id, value)
    dialog.destroy()
    return true
  }
})
dialog.update({ requestId: 'name', title: '如何称呼你？', buttonText: '确定',
  defaultValue: '', ruleText: '请填写姓名' })
```
