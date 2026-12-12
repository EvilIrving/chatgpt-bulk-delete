# ChatGPT 批量删除

[English](README.md) · [中文](README.zh-CN.md) · [官网](https://evilirving.github.io/chatgpt-bulk-delete/) · [隐私说明](https://evilirving.github.io/chatgpt-bulk-delete/privacy.html)

在 `chatgpt.com` 侧边栏直接批量删除对话、聊天记录和项目的浏览器扩展。

ChatGPT 把删除藏在每行的 **•••** 菜单和确认弹窗里，只能逐条清理。这个扩展在每条对话和项目旁直接放上删除按钮；清理大量对话时，点列表标题旁的多选图标即可勾选、Shift 连选并批量删除。

<p align="center">
  <img src="docs/sidebar.png" width="360" alt="ChatGPT 侧边栏：勾选对话，每条旁边有删除">
</p>

## 用法

- **删单条对话或项目：** 悬停对应行，点击 **•••** 旁边的垃圾桶图标。
- **批量删对话：** 点击对话列表标题旁的多选图标，勾选对话（支持 `Shift` 连选与 `Ctrl/⌘ + A` 全选可见对话），点击带数量角标的删除按钮，二次点击（或按 `Enter`）确认批量删除，按 `Esc` 取消确认或退出多选。

页面不加弹窗，也不加悬浮条。

## 安装

- 在 [GitHub Releases](https://github.com/EvilIrving/chatgpt-bulk-delete/releases) 下载最新压缩包并解压，打开 `chrome://extensions` 开启「开发者模式」，点击「加载已解压的扩展程序」选择解压目录。
- 支持 Chrome、Edge、Brave、Arc。

## 隐私

仅在 `chatgpt.com` 与 `chat.openai.com` 运行，不申请 `storage`、`identity`、`tabs` 或任何额外站点权限。删除操作直接复用当前已登录的 ChatGPT 会话，不收集或外传任何数据。详见 [隐私说明](https://evilirving.github.io/chatgpt-bulk-delete/privacy.html)。

## 支持与许可

独立开源项目，与 OpenAI 无隶属关系。问题反馈请提交至 [GitHub Issues](https://github.com/EvilIrving/chatgpt-bulk-delete/issues)。MIT 许可，图标来自 [Remix Icon](https://remixicon.com)。
