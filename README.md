# ChatGPT Bulk Delete

[English](README.md) · [中文](README.zh-CN.md) · [Website](https://evilirving.github.io/chatgpt-bulk-delete/) · [Privacy](https://evilirving.github.io/chatgpt-bulk-delete/privacy.html)

Chrome extension to bulk delete ChatGPT chats, conversation history, and projects directly in the sidebar on `chatgpt.com`.

ChatGPT hides Delete inside **•••** and a confirmation modal. This extension places a trash button on every chat and project row, plus inline checkboxes, Shift-range selection, and a two-step batch confirmation chip when clearing many threads at once.

<p align="center">
  <img src="docs/sidebar.png" width="360" alt="ChatGPT sidebar with bulk-select checkboxes and a delete icon on each chat">
</p>

## Use

- **One chat or one project:** hover the row and click the trash icon next to **•••**.
- **Many chats:** click the multi-select icon beside the chat list header, check items (hold `Shift` to select a range, or press `Ctrl/⌘ + A` for all visible chats), then click the delete button (`Delete N?` confirms batch deletion; `Esc` disarms or exits).

Nothing else is added to the page—no popup window and no floating bar.

## Install

- **Release ZIP:** download the latest package from [GitHub Releases](https://github.com/EvilIrving/chatgpt-bulk-delete/releases), unzip it, open `chrome://extensions`, enable **Developer mode**, and click **Load unpacked**.
- Works in Chrome, Edge, Brave, and Arc.

## Privacy

Runs exclusively on `chatgpt.com` and `chat.openai.com`. Zero `storage`, `identity`, `tabs`, or extra host permissions. Deletions execute directly through your signed-in ChatGPT session; zero data is collected or sent anywhere else. Full policy: [Privacy Policy](https://evilirving.github.io/chatgpt-bulk-delete/privacy.html).

## Support & License

Independent open-source project, not affiliated with or endorsed by OpenAI. Report issues on [GitHub Issues](https://github.com/EvilIrving/chatgpt-bulk-delete/issues). MIT License. Icons from [Remix Icon](https://remixicon.com).
