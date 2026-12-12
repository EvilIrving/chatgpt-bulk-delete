# Chrome Web Store Submission — v1.1.0

## Package Info
- Title (软件包中的标题): ChatGPT Bulk Delete — Sidebar History & Project Cleaner
- Summary (软件包中的摘要): Bulk delete ChatGPT chats, history, and projects in the sidebar with multi-select checkboxes, Shift-range select & 1-click trash.
- Description (说明):
Clean up dozens or hundreds of throwaway ChatGPT conversations and projects in seconds, right inside the sidebar with no popup clutter and no extra browser permissions.

The default web UI hides removal behind a "•••" menu and confirmation modal for every single thread, which slows down clearing one-off image generations, scratchpads, or old workspaces. This extension adds native-looking controls directly where your conversation list already lives.

Key features:
- Inline Multi-Select: Click the selection icon beside the history header to show checkboxes on every conversation row without opening a separate popup.
- Shift-Click Range & Select All: Hold Shift and click to toggle an entire range of threads at once, or select all visible rows with the header checkbox or Ctrl/Cmd + A.
- Live Counter & Two-Step Safety Guard: Shows how many threads are selected on the action button. For multiple items, the first click arms a "Delete N?" confirmation chip (press Enter or click again to confirm, or Esc to cancel) to prevent accidental loss.
- Direct Row Trash for Threads & Projects: Hover any conversation or project row to remove it via a trash icon placed beside "•••", with dynamic title spacing so names never overlap controls.
- Optimistic Cleanup with Rollback: Selected items disappear immediately while requests finish in parallel. If any request fails, only that row is restored.
- Keyboard-Friendly & Theme Matched: Supports Esc, Ctrl/Cmd + A, Delete/Backspace, and Enter in selection mode, matching dark and light themes automatically.

Privacy & security:
- Zero Extra Chrome Permissions: Requests no storage, tabs, identity, or broad host access.
- Strictly Scoped: Runs only on chatgpt.com and chat.openai.com.
- Local & Direct: Uses your active signed-in session directly in the browser. Nothing is collected, logged, or sent to any external server. Free and MIT open source.

Independent open-source utility; not affiliated with or endorsed by OpenAI.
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
