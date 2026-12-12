# Chrome Web Store Submission — v1.1.0

## Package Info
- Title (软件包中的标题): ChatGPT Bulk Delete — Sidebar History & Project Cleaner
- Summary (软件包中的摘要): Bulk delete ChatGPT chats, history, and projects in the sidebar with multi-select checkboxes, Shift-range select & 1-click trash.
- Description (说明):
Clean up dozens or hundreds of throwaway ChatGPT conversations and projects in seconds—directly inside the ChatGPT sidebar, with zero popup clutter and zero extra browser permissions.

Native ChatGPT hides the Delete option behind a "•••" dropdown menu and a confirmation modal for every single thread, making it tedious to clear one-off image generations, debugging scratchpads, or old projects. ChatGPT Bulk Delete adds native-looking controls right where your chat history already lives.

Key Features:
- Inline Bulk Multi-Select: Click the selection icon beside your chat history header to reveal checkboxes on every conversation row. No separate extension popup window required.
- Shift-Click Range & Select All: Hold Shift and click to check or uncheck an entire range of chats at once, or toggle all visible conversations with the header checkbox or Ctrl/Cmd + A.
- Live Counter & Two-Step Batch Safety Guard: Shows the exact number of selected conversations on the delete button. When deleting multiple chats, a first click arms a clear "Delete N?" confirmation chip (press Enter or click again to confirm, or press Esc to disarm) so you never wipe threads by accident.
- One-Click Row Trash for Chats & Projects: Hover any chat or ChatGPT Project row to delete it immediately from a trash button placed right beside "•••", with automatic dynamic title spacing so project names never overlap action buttons.
- Instant Optimistic Cleanup with Rollback: Selected conversations disappear from the sidebar immediately while parallel deletion requests finish in the background. If a network request fails, only that row is restored cleanly.
- Keyboard-Friendly & Native Styling: Supports Esc, Ctrl/Cmd + A, Delete/Backspace, and Enter in selection mode, matching ChatGPT's dark and light themes seamlessly.

Privacy & Security First:
- Zero Extra Chrome Permissions: Requests no storage, tabs, identity, or broad host permissions.
- Strictly Scoped: Runs exclusively on chatgpt.com and chat.openai.com.
- 100% Local & Direct: Uses your active signed-in ChatGPT session directly in the browser. Nothing is ever collected, logged, or transmitted to any external server. No analytics, no tracking, no paid tiers, and MIT open source.

ChatGPT Bulk Delete is an independent open-source extension and is not affiliated with or endorsed by OpenAI.

Keywords: chatgpt bulk delete, delete chatgpt history, clear chatgpt conversations, mass delete chatgpt chats, chatgpt project deleter, chatgpt sidebar cleaner, remove multiple chatgpt chats, openai chat history manager
- Category (分类): Workflow & Planning

## Single Purpose (单一用途)
148/1000
Add inline multi-select checkboxes and one-click delete buttons to the ChatGPT sidebar so users can quickly delete individual or multiple chats and projects.

## Permission Justifications (需请求权限的理由)
- Host permissions `https://chatgpt.com/*` and `https://chat.openai.com/*` (285/1000): Required to inject the inline delete buttons and multi-select checkboxes into the ChatGPT sidebar DOM and trigger conversation or project deletion within the user's active ChatGPT session. The extension does not run on any other websites and requests zero additional Chrome API permissions.

## Remote Code (远程代码)
- Using remote code? No

## Data Usage (数据使用)

### Data Collection Categories
- [ ] Personally identifiable information
- [ ] Health information
- [ ] Financial and payment information
- [ ] Authentication information
- [ ] Personal communications
- [ ] Location
- [ ] Web history
- [ ] User activity
- [ ] Website content

### Data Use Certifications
- [x] I do not sell or transfer user data to third parties for uses outside of approved use cases
- [x] I do not use or transfer user data for purposes unrelated to my product's single purpose
- [x] I do not use or transfer user data to determine creditworthiness or for lending

## Official URLs
- Associated website: None
- Homepage URL (首页网址, max 2048 chars): https://evilirving.github.io/chatgpt-bulk-delete/
- Support page URL (支持信息页面网址, max 2048 chars): https://github.com/EvilIrving/chatgpt-bulk-delete/issues

## Adult Content
- Contains adult content? No

## Privacy Policy (隐私权政策)
- URL (max 2048 chars): https://evilirving.github.io/chatgpt-bulk-delete/privacy.html

## Product Support
- Enable product support? On

## Distribution
- Payment: Free
- Visibility: Public
