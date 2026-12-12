# ChatGPT Bulk Delete 工程规格与协作规范 (AGENTS.md)

## 1. 项目定位与核心边界

- **项目定位**：ChatGPT 侧边栏对话与项目批量删除工具（Chrome Extension Manifest V3）。轻量原生体验增强，免额外浮窗面板，直接在侧边栏行级注入垃圾桶图标与多选复选框，支持单删、实时计数、两段式批量确认与批量软删除。
- **零权限设计（Least Privilege）**：`manifest.json` 中 `permissions` 与 `host_permissions` 保持缺省为空，不申请 `storage`、`identity`、`cookies` 等敏感权限，零外部网络请求。
- **数据安全硬红线**：
  - 严禁向任何第三方服务器回传用户 Token、会话历史、Prompt 或行为埋点。
  - 所有操作均依托当前页面已登录的会话上下文（Cookie / Bearer Token / Session）。
  - 删除请求仅对 ChatGPT 原生 `/backend-api/*` 接口发起同源调用。

## 2. 目录布局与文件职责

- `manifest.json`：声明 MV3 规范，匹配 `matches: ["https://chatgpt.com/*", "https://chat.openai.com/*"]`，声明 `world: "MAIN"` 和 `run_at: "document_start"`。
- `content.js`：核心状态机与 DOM 投影（`idle` / `selecting` / `armed` / `deleting`），监听侧边栏虚拟列表、注入复选框与删除按钮、支持 Shift 连选与键盘快捷键、调用 ChatGPT 原生 session API 执行节流批量删除并在 429 限流时自动熔断回滚。
- `content.css`：样式定义，原生对齐样式、垃圾桶高亮、暗黑与浅色主题适配（CSS 变量映射），命名空间约束为 `.cgbd-*`。
- `docs/`：GitHub Pages 公开站点（`index.html`、`install.html`、`privacy.html`、`support.html`、`site.css`）。
- `release-docs/` 与 `store/`：发布检查表、商店文案、提审问卷与 Figma 导出的宣传图/截图（Figma 设计稿：`https://www.figma.com/design/mPTh7OcyASJrh67OZ11D0v`）。
- `scripts/`：发布基线校验、确定性打包与 ZIP 泄漏检查脚本（`npm run release`）。
- `test/`：离线无头 Chrome + CDP 回归测试套件（`npm test` / `node test/run.mjs`）。
- `CONTRIBUTING.md` 与 `GROWTH.md`：贡献指南与增长定位文档。

## 3. 硬规则与不变式

1. **零外部依赖与零回传**：代码库不得引入外部远程资源、CDN 脚本或遥测探针；禁止向非官方域名发送任何网络请求。
2. **官方 UI 拟合**：
   - 界面视觉融入 ChatGPT 官方侧栏设计语言，不在侧栏外增加浮窗面板。
   - 垃圾桶图标优先克隆官方原生 SVG 标记（`applyTrashIcon()`），保持与原生控件风格一致。
   - 适配宿主 CSS 变量（如 `--text-secondary`、`--text-error`），自适应深浅主题。
3. **SPA 与虚拟列表稳健对抗**：
   - 采用持久化 `MutationObserver` 结合防抖与定时巡检修复 React 重渲染，侧边栏收起时（`width <= 80`）静默跳过。
   - 单行注入或删除异常彼此隔离，不得阻塞后续行与队列执行。
4. **风控规避与安全调用**：
   - 批量删除采用受控并发与节流间隔，遇到持续 HTTP 429 时立即熔断并将未删条目恢复回列表。

## 4. 验证与发布流程

1. 修改 `content.js` 或 `content.css` 后，运行 `npm test` 通过全部无头 Chrome 回归检查。
2. 改公开信息时，同步更新 `docs/`、`release-docs/`、`store/` 与双语 `README.md` / `README.zh-CN.md`。
3. 发布前运行 `npm run release`，按 `release-docs/release-checklist.md` 完成浏览器手工验证，通用发布规范遵循全局 `browser-extension-baseline` 技能。
