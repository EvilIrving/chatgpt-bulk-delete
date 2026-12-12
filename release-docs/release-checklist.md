# Release checklist

Run `npm test && npm run release`. It executes all 95 headless Chrome sidebar regression checks, validates `manifest.json` / `package.json` / Zero-Permission constraints / site & release files, builds `releases/chatgpt-bulk-delete-chrome-v1.1.0.zip` and `releases/chatgpt-bulk-delete-edge-v1.1.0.zip`, and verifies zero leaked docs, tests, SVGs, or git metadata.

Manual smoke check before store submission:
1. Load `build/package/chrome` unpacked in `chrome://extensions` and open `https://chatgpt.com`.
2. Hover a chat row and a project row: confirm the inline trash icon sits next to `•••` and project titles do not overlap the three-icon action group.
3. Click the multi-select icon in the chat section header: confirm checkboxes appear, Shift-click selects a range, the live counter updates, first click on Delete arms `Delete N?`, `Esc` disarms without leaving selection mode, and a second click removes the selected rows immediately.
4. Confirm `manifest.json` declares zero `permissions` and zero `host_permissions` outside `content_scripts.matches` (`chatgpt.com` and `chat.openai.com`), and confirm `https://evilirving.github.io/chatgpt-bulk-delete/privacy.html` returns HTTP 200.
