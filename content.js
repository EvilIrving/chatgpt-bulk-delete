(() => {
  if (window.__cgbdLoaded) return;
  window.__cgbdLoaded = true;

  const EDIT_RE = /edit|编辑|編輯|編集|수정/i;
  const ID_RE = /\/c\/([a-zA-Z0-9-]+)/;
  const PROJECT_RE = /\/g\/(g-p-[a-zA-Z0-9-]+)|\/projects?\/([a-zA-Z0-9_-]+)|(g-p-[a-zA-Z0-9-]+)/;
  const PROJECT_SECTION_RE = /^(项目|專案|プロジェクト|프로젝트|Projects)$/i;
  const SKIP_PROJECT_ROW_RE = /查看更多|see more|show more|新项目|new project|view all|更多项目/i;
  const ARM_TIMEOUT_MS = 3500;
  const ARM_THRESHOLD = 2;

  const PHASE = Object.freeze({
    IDLE: "idle",
    SELECTING: "selecting",
    ARMED: "armed",
    DELETING: "deleting",
  });

  const ICON = {
    list: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.99979 7V3C6.99979 2.44772 7.4475 2 7.99979 2H20.9998C21.5521 2 21.9998 2.44772 21.9998 3V16C21.9998 16.5523 21.5521 17 20.9998 17H17V20.9925C17 21.5489 16.551 22 15.9925 22H3.00728C2.45086 22 2 21.5511 2 20.9925L2.00276 8.00748C2.00288 7.45107 2.4518 7 3.01025 7H6.99979ZM8.99979 7H15.9927C16.549 7 17 7.44892 17 8.00748V15H19.9998V4H8.99979V7ZM15 9H4.00255L4.00021 20H15V9ZM8.50242 18L4.96689 14.4645L6.3811 13.0503L8.50242 15.1716L12.7451 10.9289L14.1593 12.3431L8.50242 18Z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 6H22V8H20V21C20 21.5523 19.5523 22 19 22H5C4.44772 22 4 21.5523 4 21V8H2V6H7V3C7 2.44772 7.44772 2 8 2H16C16.5523 2 17 2.44772 17 3V6ZM18 8H6V20H18V8ZM9 4V6H15V4H9Z"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.9997 10.5865L16.9495 5.63672L18.3637 7.05093L13.4139 12.0007L18.3637 16.9504L16.9495 18.3646L11.9997 13.4149L7.04996 18.3646L5.63574 16.9504L10.5855 12.0007L5.63574 7.05093L7.04996 5.63672L11.9997 10.5865Z"/></svg>',
    boxOff: '<svg class="cgbd-i-off" viewBox="0 0 24 24" fill="currentColor"><path d="M4 3H20C20.5523 3 21 3.44772 21 4V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V4C3 3.44772 3.44772 3 4 3ZM5 5V19H19V5H5Z"/></svg>',
    boxOn: '<svg class="cgbd-i-on" viewBox="0 0 24 24" fill="currentColor"><path d="M4 3H20C20.5523 3 21 3.44772 21 4V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V4C3 3.44772 3.44772 3 4 3ZM11.0026 16L18.0737 8.92893L16.6595 7.51472L11.0026 13.1716L8.17421 10.3431L6.75999 11.7574L11.0026 16Z"/></svg>',
    boxMix: '<svg class="cgbd-i-mix" viewBox="0 0 24 24" fill="currentColor"><path d="M4 3H20C20.5523 3 21 3.44772 21 4V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V4C3 3.44772 3.44772 3 4 3ZM7 11V13H17V11H7Z"/></svg>',
  };
  const TOGGLE = ICON.boxOff + ICON.boxOn + ICON.boxMix;

  /* --- Domain state machine ------------------------------------------------ */

  const model = {
    phase: PHASE.IDLE,
    selected: new Set(),
    pending: new Set(),
    deleted: new Set(),
    lastId: null,
    armTimer: 0,
    token: null,
    tokenAt: 0,
  };

  function isSelecting() {
    return model.phase === PHASE.SELECTING || model.phase === PHASE.ARMED;
  }

  function isArmed() {
    return model.phase === PHASE.ARMED;
  }

  function isDeleting() {
    return model.phase === PHASE.DELETING;
  }

  function clearArmTimer() {
    if (model.armTimer) {
      clearTimeout(model.armTimer);
      model.armTimer = 0;
    }
  }

  function disarm() {
    clearArmTimer();
    if (model.phase === PHASE.ARMED) model.phase = PHASE.SELECTING;
  }

  function arm() {
    clearArmTimer();
    model.phase = PHASE.ARMED;
    model.armTimer = setTimeout(() => {
      model.armTimer = 0;
      if (model.phase === PHASE.ARMED) {
        model.phase = PHASE.SELECTING;
        paint();
      }
    }, ARM_TIMEOUT_MS);
  }

  function gone(id) {
    return model.deleted.has(id) || model.pending.has(id);
  }

  /* --- Pure boundary parsers ----------------------------------------------- */

  function zh() {
    return (document.documentElement.lang || "").toLowerCase().startsWith("zh");
  }

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  function idFromHref(href) {
    const m = String(href || "").match(ID_RE);
    return m ? m[1] : null;
  }

  function projectIdFromHref(href) {
    const m = String(href || "").match(PROJECT_RE);
    return m ? m[1] || m[2] || m[3] : null;
  }

  function currentId() {
    return idFromHref(location.pathname);
  }

  function textOf(el) {
    return (el?.textContent || "").replace(/\s+/g, " ").trim();
  }

  function editableTarget(target) {
    if (!(target instanceof Element)) return false;
    return Boolean(
      target.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]')
    );
  }

  function decodeAccountId(token) {
    try {
      const parts = String(token || "").split(".");
      if (parts.length < 2) return "";
      let b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      const payload = JSON.parse(atob(b64));
      return (
        payload["https://api.openai.com/auth"]?.chatgpt_account_id ||
        payload.chatgpt_account_id ||
        ""
      );
    } catch {
      return "";
    }
  }

  /* --- Toolbar construction & copy ----------------------------------------- */

  const tools = document.createElement("div");
  tools.className = "cgbd-tools";
  tools.innerHTML =
    `<button type="button" class="cgbd-btn cgbd-enter" aria-label="Select chats">${ICON.list}</button>` +
    `<button type="button" class="cgbd-btn cgbd-toggle cgbd-on cgbd-all" role="checkbox" aria-checked="false" aria-label="Select all">${TOGGLE}</button>` +
    `<button type="button" class="cgbd-btn cgbd-on cgbd-del" aria-label="Delete selected chats" disabled><span class="cgbd-del-icon">${ICON.trash}</span><span class="cgbd-count" aria-live="polite"></span></button>` +
    `<button type="button" class="cgbd-btn cgbd-on cgbd-x" aria-label="Cancel selection">${ICON.x}</button>`;

  const enterBtn = tools.querySelector(".cgbd-enter");
  const allBtn = tools.querySelector(".cgbd-all");
  const delBtn = tools.querySelector(".cgbd-del");
  const delIconWrap = tools.querySelector(".cgbd-del-icon");
  const countEl = tools.querySelector(".cgbd-count");
  const closeBtn = tools.querySelector(".cgbd-x");

  function svgMarkup(svg) {
    const clone = svg.cloneNode(true);
    clone.removeAttribute("class");
    clone.removeAttribute("width");
    clone.removeAttribute("height");
    clone.removeAttribute("style");
    if (!clone.getAttribute("viewBox")) clone.setAttribute("viewBox", "0 0 24 24");
    clone.setAttribute("fill", "currentColor");
    return clone.outerHTML;
  }

  function nativeDeleteIcon() {
    const nodes = document.querySelectorAll(
      '[data-testid="delete-chat-menu-item"] svg, [data-testid="delete-project-menu-item"] svg, [role="menuitem"] svg'
    );
    for (const svg of nodes) {
      const host = svg.closest('[role="menuitem"], button, a');
      const t = `${host?.textContent || ""} ${host?.getAttribute("data-testid") || ""} ${host?.getAttribute("aria-label") || ""}`;
      if (/delete|删除|刪除|削除/i.test(t)) return svgMarkup(svg);
    }
    return null;
  }

  let trashLocked = false;
  function applyTrashIcon() {
    if (trashLocked) return;
    const markup = nativeDeleteIcon();
    if (!markup) return;
    trashLocked = true;
    ICON.trash = markup;
    if (delIconWrap) delIconWrap.innerHTML = markup;
    for (const btn of document.querySelectorAll(".cgbd-row-del")) {
      btn.innerHTML = markup;
    }
  }

  function setTip(el, label) {
    el.setAttribute("aria-label", label);
    el.setAttribute("title", label);
  }

  function labelize(selectedCount = 0) {
    const z = zh();
    setTip(enterBtn, z ? "批量选择对话" : "Select chats");
    setTip(allBtn, z ? "全选可见对话 (Ctrl/⌘+A)" : "Select all visible chats (Ctrl/⌘+A)");
    setTip(closeBtn, z ? "取消选择 (Esc)" : "Cancel selection (Esc)");

    if (isArmed() && selectedCount > 0) {
      setTip(
        delBtn,
        z
          ? `确认删除 ${selectedCount} 条对话（再点一次或按 Enter）`
          : `Confirm deleting ${selectedCount} chats (click again or press Enter)`
      );
    } else if (selectedCount > 0) {
      setTip(
        delBtn,
        z ? `删除已选的 ${selectedCount} 条对话` : `Delete ${selectedCount} selected chat${selectedCount === 1 ? "" : "s"}`
      );
    } else {
      setTip(delBtn, z ? "删除所选对话" : "Delete selected chats");
    }
  }

  /* --- DOM boundary queries ------------------------------------------------ */

  function rowsFor(id) {
    return document.querySelectorAll(`[data-cgbd-id="${CSS.escape(id)}"]`);
  }

  function hideRow(id) {
    for (const el of rowsFor(id)) {
      if (el.classList.contains("cgbd-row-del")) continue;
      if (el.dataset.cgbdDisplay == null) el.dataset.cgbdDisplay = el.style.display || "";
      el.style.display = "none";
    }
  }

  function showRow(id) {
    for (const el of rowsFor(id)) {
      if (el.dataset.cgbdDisplay == null) continue;
      el.style.display = el.dataset.cgbdDisplay;
      delete el.dataset.cgbdDisplay;
    }
  }

  function sidebarRoot() {
    const navs = document.querySelectorAll("nav");
    for (const nav of navs) {
      if (nav.getBoundingClientRect().width > 80) return nav;
    }
    const aside = document.querySelector("aside");
    if (aside && aside.getBoundingClientRect().width > 80) return aside;
    const history = document.querySelector("[id^='history']");
    if (history) {
      return (
        history.closest("nav") ||
        history.closest("aside") ||
        history.closest("[class*='sidebar']") ||
        history.parentElement
      );
    }
    return document.querySelector("[class*='sidebar']");
  }

  function projectSection() {
    const root = sidebarRoot() || document;
    const sections = [
      ...root.querySelectorAll("div.group\\/sidebar-expando-section"),
      ...root.querySelectorAll("[class*='sidebar-expando-section']"),
    ];
    for (const section of sections) {
      const label = section.querySelector("h2, h3, [class*='menu-label']");
      if (label && PROJECT_SECTION_RE.test(textOf(label))) return section;
    }
    for (const el of root.querySelectorAll("h2, h3, button, span")) {
      if (!PROJECT_SECTION_RE.test(textOf(el))) continue;
      return (
        el.closest("div.group\\/sidebar-expando-section") ||
        el.closest("[class*='expando']") ||
        el.parentElement?.parentElement ||
        el.parentElement
      );
    }
    return null;
  }

  function conversationLinks() {
    const root = sidebarRoot();
    if (!root) return [];
    const out = [];
    const seen = new Set();
    for (const a of root.querySelectorAll('a[href*="/c/"]')) {
      const id = idFromHref(a.href);
      if (!id || seen.has(id)) continue;
      const r = a.getBoundingClientRect();
      if (!gone(id) && (r.width < 8 || r.height < 8)) continue;
      seen.add(id);
      out.push(a);
    }
    return out;
  }

  function projectIdFromEl(el) {
    const nodes = [el, ...el.querySelectorAll("a[href], [data-testid], [data-project-id]")];
    for (const node of nodes) {
      const href = node.getAttribute?.("href") || node.href || "";
      const id = projectIdFromHref(href);
      if (id && !idFromHref(href)) return id;
      const testid = node.getAttribute?.("data-testid") || "";
      const m = testid.match(/g-p-[a-zA-Z0-9-]+/);
      if (m) return m[0];
      const pid = node.getAttribute?.("data-project-id");
      if (pid) return pid;
    }
    return null;
  }

  function projectRows() {
    const section = projectSection();
    const scopes = section ? [section] : [sidebarRoot()].filter(Boolean);
    const out = [];
    const seen = new Set();
    for (const scope of scopes) {
      const items = section
        ? scope.querySelectorAll("a[href], [data-testid*='project']")
        : scope.querySelectorAll('a[href*="/g/g-p-"], a[href*="/project/"], a[href*="g-p-"]');
      for (const el of items) {
        if (el.closest(".cgbd-tools") || el.classList.contains("cgbd-btn")) continue;
        const t = textOf(el);
        if (!t || PROJECT_SECTION_RE.test(t) || SKIP_PROJECT_ROW_RE.test(t)) continue;
        if (idFromHref(el.getAttribute?.("href") || el.href || "")) continue;
        const r = el.getBoundingClientRect();
        if (r.height < 18 || r.width < 40) continue;
        const id = projectIdFromEl(el) || "name:" + t.slice(0, 80);
        if (seen.has(id) || gone(id)) continue;
        seen.add(id);
        out.push({ el, id });
      }
      if (section && out.length) break;
    }
    if (!out.length && scopes[0]) {
      for (const btn of scopes[0].querySelectorAll("button")) {
        if (btn.classList.contains("cgbd-btn")) continue;
        const label = `${btn.getAttribute("aria-label") || ""} ${btn.dataset.testid || ""}`;
        const isAction =
          btn.getAttribute("aria-haspopup") === "menu" ||
          /options|more|更多|edit|编辑|rename|menu/i.test(label);
        if (!isAction && btn !== btn.parentElement?.querySelector("button:last-of-type")) continue;
        const row =
          btn.closest("a[href], li, [class*='group/']") ||
          btn.parentElement?.parentElement;
        if (!row || row === scopes[0]) continue;
        if (row.closest("[class*='sidebar-expando-section-header']")) continue;
        const t = textOf(row);
        if (!t || PROJECT_SECTION_RE.test(t) || SKIP_PROJECT_ROW_RE.test(t)) continue;
        const id = projectIdFromEl(row) || "name:" + t.slice(0, 80);
        if (seen.has(id) || gone(id)) continue;
        seen.add(id);
        out.push({ el: row, id });
      }
    }
    return out;
  }

  function visibleIds(links) {
    return (links || conversationLinks())
      .map((a) => idFromHref(a.href))
      .filter((id) => id && !gone(id));
  }

  function rowOwner(link) {
    let el = link;
    for (let i = 0; i < 5 && el && el !== document.body; i++) {
      const links = el.querySelectorAll('a[href*="/c/"]');
      const menu = el.querySelector(
        'button[aria-haspopup="menu"], button[data-testid="conversation-options-button"], button[data-conversation-options-trigger]'
      );
      if (menu && links.length <= 1) return el;
      el = el.parentElement;
    }
    return link;
  }

  function projectOwner(el) {
    let node = el;
    for (let i = 0; i < 6 && node && node !== document.body; i++) {
      const nested = node.closest?.("[data-cgbd-id]");
      if (nested && nested !== node && nested.contains(el) === false) {
        node = node.parentElement;
        continue;
      }
      const btns = [...node.querySelectorAll("button")].filter((b) => {
        if (b.classList.contains("cgbd-btn")) return false;
        const inner = b.closest("[data-cgbd-id]");
        return !inner || inner === node;
      });
      if (btns.length) return node;
      node = node.parentElement;
    }
    return el;
  }

  function findRowActionAnchor(owner) {
    const buttons = [...owner.querySelectorAll("button")].filter((b) => {
      if (b.classList.contains("cgbd-btn")) return false;
      const nested = b.closest("[data-cgbd-id]");
      if (nested && nested !== owner) return false;
      return true;
    });
    const more = buttons.find((b) => {
      const label = `${b.getAttribute("aria-label") || ""} ${b.dataset.testid || ""}`;
      return (
        b.getAttribute("aria-haspopup") === "menu" ||
        /options|more|更多|menu/i.test(label)
      );
    });
    return more || buttons[buttons.length - 1] || null;
  }

  function matchSizeOne(from, btn) {
    const r = from.getBoundingClientRect();
    const w = Math.round(r.width);
    const h = Math.round(r.height);
    if (w >= 16 && w <= 28) btn.style.width = w + "px";
    if (h >= 16 && h <= 28) btn.style.height = h + "px";
    const icon = from.querySelector("svg");
    if (!icon) return;
    const s = Math.round(
      Math.max(icon.getBoundingClientRect().width, icon.getBoundingClientRect().height)
    );
    if (s < 12 || s > 22) return;
    const svg = btn.querySelector("svg");
    if (svg) {
      svg.style.width = s + "px";
      svg.style.height = s + "px";
    }
  }

  function makeRowDelete(kind, id) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cgbd-btn cgbd-row-del";
    btn.dataset.cgbdKind = kind;
    btn.dataset.cgbdId = id;
    const tip = zh() ? "删除" : "Delete";
    setTip(btn, tip);
    btn.innerHTML = ICON.trash;
    return btn;
  }

  function inlineHost(owner) {
    if (owner.matches('a, [role="button"]')) return owner;
    return owner.querySelector(':scope > [role="button"], :scope > a');
  }

  function placeRowDelete(owner, kind, id) {
    const anchor = findRowActionAnchor(owner);
    const all = [...owner.querySelectorAll(".cgbd-row-del")];
    const keep = all.find((b) => b.dataset.cgbdId === id);
    for (const b of all) {
      if (b !== keep) b.remove();
    }

    const btn = keep && keep.isConnected ? keep : makeRowDelete(kind, id);
    btn.classList.remove("cgbd-row-del--abs");
    btn.dataset.cgbdKind = kind;

    if (anchor) {
      if (
        btn.parentElement !== anchor.parentElement ||
        btn.previousElementSibling !== anchor
      ) {
        anchor.insertAdjacentElement("afterend", btn);
      }
      matchSizeOne(anchor, btn);
      return;
    }

    const host = inlineHost(owner);
    if (!host) {
      btn.remove();
      return;
    }
    if (btn.parentElement !== host) host.appendChild(btn);
    btn.style.removeProperty("width");
    btn.style.removeProperty("height");
  }

  function isEditButton(btn) {
    if (btn.closest('a[href*="/c/"]')) return false;
    const text = `${btn.getAttribute("aria-label") || ""} ${btn.textContent || ""}`.trim();
    return EDIT_RE.test(text);
  }

  function findHeader(history) {
    const prev = history.previousElementSibling;
    if (prev && prev.querySelector("button, h2, h3, h4")) return prev;
    const parent = history.parentElement;
    if (!parent) return null;
    for (const child of parent.children) {
      if (child === history) break;
      if (child.querySelector("button")) return child;
    }
    return null;
  }

  function findInsertPoint() {
    const history = document.querySelector("[id^='history']");
    const root = sidebarRoot();
    if (history) {
      const header = findHeader(history);
      if (header) {
        const native = [...header.querySelectorAll("button")].filter(
          (b) => !b.classList.contains("cgbd-btn")
        );
        if (native.length) return { after: native[native.length - 1] };
        return { append: header };
      }
    }
    if (root) {
      const edit = [...root.querySelectorAll("button")].find(isEditButton);
      if (edit) return { after: edit };
    }
    if (history) return { overlay: history.parentElement || history };
    if (root) return { overlay: root };
    return null;
  }

  function matchSize(from) {
    const r = from.getBoundingClientRect();
    const w = Math.round(r.width);
    const h = Math.round(r.height);
    if (w < 16 || w > 28 || h < 16 || h > 28) return;
    for (const btn of tools.querySelectorAll(".cgbd-btn")) {
      btn.style.width = w + "px";
      btn.style.height = h + "px";
    }
    const icon = from.querySelector("svg");
    if (!icon) return;
    const s = Math.round(Math.max(icon.getBoundingClientRect().width, icon.getBoundingClientRect().height));
    if (s < 12 || s > 22) return;
    for (const svg of tools.querySelectorAll("svg")) {
      svg.style.width = s + "px";
      svg.style.height = s + "px";
    }
  }

  function placeTools() {
    if (tools.isConnected && sidebarRoot()?.contains(tools)) return;
    const point = findInsertPoint();
    if (!point) return;
    tools.classList.remove("cgbd-tools--overlay");
    if (point.after) {
      point.after.insertAdjacentElement("afterend", tools);
      matchSize(point.after);
    } else if (point.append) {
      point.appendChild(tools);
    } else if (point.overlay) {
      const host = point.overlay;
      if (getComputedStyle(host).position === "static") host.style.position = "relative";
      tools.classList.add("cgbd-tools--overlay");
      host.appendChild(tools);
    }
    labelize();
  }

  function checkboxMarkup(title) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cgbd-check cgbd-toggle";
    btn.setAttribute("role", "checkbox");
    btn.setAttribute("aria-checked", "false");
    if (title) {
      btn.setAttribute("aria-label", zh() ? `选择 ${title}` : `Select ${title}`);
    }
    btn.innerHTML = TOGGLE;
    return btn;
  }

  function restoreRow(owner) {
    owner.querySelector(":scope > .cgbd-check")?.remove();
    delete owner.dataset.cgbdSelected;
    if (owner.dataset.cgbdPad != null) {
      owner.style.paddingLeft = owner.dataset.cgbdPad;
      delete owner.dataset.cgbdPad;
    }
    if (owner.dataset.cgbdPos != null) {
      owner.style.position = owner.dataset.cgbdPos;
      delete owner.dataset.cgbdPos;
    }
    if (owner.style.getPropertyValue("--cgbd-row-reserve")) {
      owner.style.removeProperty("--cgbd-row-reserve");
    }
    if ((owner.getAttribute("style") || "").trim() === "") {
      owner.removeAttribute("style");
    }
  }

  function ensureRow(link) {
    const id = idFromHref(link.href);
    if (!id) return;
    const owner = rowOwner(link);
    owner.dataset.cgbdId = id;
    owner.dataset.cgbdKind = "chat";
    if (gone(id)) {
      restoreRow(owner);
      hideRow(id);
      return;
    }
    if (!isSelecting()) {
      restoreRow(owner);
    } else {
      if (getComputedStyle(owner).position === "static") {
        if (owner.dataset.cgbdPos == null) owner.dataset.cgbdPos = owner.style.position;
        owner.style.position = "relative";
      }
      if (owner.dataset.cgbdPad == null) {
        owner.dataset.cgbdPad = owner.style.paddingLeft || "";
        const cur = parseFloat(getComputedStyle(owner).paddingLeft) || 0;
        owner.style.paddingLeft = Math.max(cur, 28) + "px";
      }
      if (!owner.querySelector(":scope > .cgbd-check")) {
        owner.appendChild(checkboxMarkup(textOf(link)));
      }
    }
    placeRowDelete(owner, "chat", id);
  }

  function ensureProject(row) {
    const { el, id } = row;
    if (!id) return;
    const owner = projectOwner(el);
    owner.dataset.cgbdId = id;
    owner.dataset.cgbdKind = "project";
    if (gone(id)) {
      hideRow(id);
      return;
    }
    placeRowDelete(owner, "project", id);
    reserveProjectActions(owner);
  }

  function reserveProjectActions(owner) {
    const btn = owner.querySelector(".cgbd-row-del");
    const group = btn?.parentElement;
    if (!btn || !group || group === owner) return;
    const w = Math.round(group.getBoundingClientRect().width);
    if (w < 16 || w > 400) return;
    owner.style.setProperty("--cgbd-row-reserve", w + 24 + "px");
  }

  function setChecked(el, on) {
    el.setAttribute("aria-checked", on ? "true" : "false");
  }

  function paint(links) {
    const selecting = isSelecting();
    const deleting = isDeleting();
    const all = links || conversationLinks();
    const ids = visibleIds(all);
    const n = ids.filter((id) => model.selected.has(id)).length;

    if (n === 0 && isArmed()) disarm();
    const armed = isArmed() && n >= ARM_THRESHOLD;

    tools.classList.toggle("is-on", selecting);
    tools.classList.toggle("is-busy", deleting);
    delBtn.disabled = deleting || n === 0;
    delBtn.classList.toggle("has-count", selecting && n > 0 && !armed);
    delBtn.classList.toggle("is-armed", selecting && armed);

    if (countEl) {
      if (armed) {
        countEl.textContent = zh() ? `确认 ${n}?` : `Delete ${n}?`;
      } else if (n > 0) {
        countEl.textContent = String(n);
      } else {
        countEl.textContent = "";
      }
    }

    const allOn = ids.length > 0 && n === ids.length;
    const mixed = n > 0 && !allOn;
    allBtn.setAttribute("aria-checked", mixed ? "mixed" : allOn ? "true" : "false");
    labelize(n);

    for (const link of all) {
      const id = idFromHref(link.href);
      const owner = rowOwner(link);
      const on = selecting && model.selected.has(id);
      if (on) owner.dataset.cgbdSelected = "true";
      else delete owner.dataset.cgbdSelected;
      const box = owner.querySelector(":scope > .cgbd-check");
      if (box) setChecked(box, on);
    }
  }

  /* --- Repair loop & bounded error isolation ------------------------------- */

  let syncing = false;
  let pending = false;
  let timer = 0;
  let reruns = 0;
  const warned = new Map();

  function warn(what, err) {
    const key = what + ":" + (err && err.message);
    const now = Date.now();
    if (now - (warned.get(key) || 0) < 30000) return;
    warned.set(key, now);
    console.warn("[cgbd]", what, err);
  }

  function safe(what, fn) {
    try {
      fn();
    } catch (err) {
      warn(what, err);
    }
  }

  function schedule(delay) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = 0;
      sync();
    }, delay);
  }

  function laidOut(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width >= 8 && r.height >= 8;
  }

  function currentIds(projects) {
    const ids = new Set();
    const root = sidebarRoot();
    if (root) {
      for (const a of root.querySelectorAll('a[href*="/c/"]')) {
        const id = idFromHref(a.href);
        if (id) ids.add(id);
      }
    }
    for (const row of projects || projectRows()) if (row.id) ids.add(row.id);
    return ids;
  }

  function sweep(ids) {
    for (const el of document.querySelectorAll(".cgbd-tools")) {
      if (el !== tools) el.remove();
    }

    const selecting = isSelecting();
    for (const btn of document.querySelectorAll(".cgbd-btn, .cgbd-check")) {
      if (tools.contains(btn)) continue;
      const isRowDel = btn.classList.contains("cgbd-row-del");
      const isCheck = btn.classList.contains("cgbd-check");
      if (!isRowDel && !isCheck) {
        btn.remove();
        continue;
      }
      const owner = btn.closest("[data-cgbd-id]");
      const id = isRowDel ? btn.dataset.cgbdId : owner?.dataset.cgbdId;
      if (isCheck && !selecting) {
        if (laidOut(btn)) btn.remove();
        continue;
      }
      if (id && ids.has(id)) continue;
      if (!laidOut(btn)) continue;
      btn.remove();
    }

    if (!selecting) {
      for (const el of document.querySelectorAll("[data-cgbd-pad], [data-cgbd-pos], [data-cgbd-selected]")) {
        if (laidOut(el)) restoreRow(el);
      }
    }
  }

  function sync() {
    if (syncing) {
      pending = true;
      return;
    }
    syncing = true;
    try {
      placeTools();
      applyTrashIcon();
      const links = conversationLinks();
      for (const link of links) safe("chat row", () => ensureRow(link));
      const projects = projectRows();
      for (const row of projects) safe("project row", () => ensureProject(row));
      safe("sweep", () => sweep(currentIds(projects)));
      safe("paint", () => paint(links));
    } catch (err) {
      warn("sync", err);
    } finally {
      syncing = false;
      if (pending) {
        pending = false;
        reruns++;
        schedule(reruns > 3 ? 400 : 0);
      } else {
        reruns = 0;
      }
    }
  }

  /* --- Transitions & user actions ------------------------------------------ */

  function toggle(id, shift) {
    disarm();
    const ids = visibleIds();
    if (shift && model.lastId && ids.includes(model.lastId) && ids.includes(id)) {
      const a = ids.indexOf(model.lastId);
      const b = ids.indexOf(id);
      const lo = Math.min(a, b);
      const hi = Math.max(a, b);
      const on = !model.selected.has(id);
      for (let i = lo; i <= hi; i++) {
        if (on) model.selected.add(ids[i]);
        else model.selected.delete(ids[i]);
      }
    } else if (model.selected.has(id)) {
      model.selected.delete(id);
    } else {
      model.selected.add(id);
    }
    model.lastId = id;
    paint();
  }

  function toggleSelectAll() {
    disarm();
    const ids = visibleIds();
    const allOn = ids.length > 0 && ids.every((id) => model.selected.has(id));
    if (allOn) ids.forEach((id) => model.selected.delete(id));
    else ids.forEach((id) => model.selected.add(id));
    model.lastId = ids[ids.length - 1] || null;
    paint();
  }

  function exitSelect() {
    clearArmTimer();
    model.phase = PHASE.IDLE;
    model.selected.clear();
    model.lastId = null;
    sync();
  }

  function enterSelect() {
    clearArmTimer();
    model.phase = PHASE.SELECTING;
    labelize(0);
    sync();
  }

  function requestBatchDelete() {
    if (isDeleting()) return;
    const ids = visibleIds().filter((id) => model.selected.has(id));
    if (!ids.length) return;
    if (ids.length >= ARM_THRESHOLD && !isArmed()) {
      arm();
      paint();
      return;
    }
    clearArmTimer();
    void executeBatchDelete(ids);
  }

  /* --- Session API boundary ------------------------------------------------ */

  async function getToken(force) {
    if (!force && model.token && Date.now() - model.tokenAt < 5 * 60 * 1000) {
      return model.token;
    }
    const res = await fetch("/api/auth/session", { credentials: "include" });
    if (!res.ok) throw new Error("session");
    const data = await res.json();
    if (!data?.accessToken) throw new Error("token");
    model.token = data.accessToken;
    model.tokenAt = Date.now();
    return model.token;
  }

  function apiHeaders(token) {
    const headers = {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    };
    const acc = decodeAccountId(token);
    if (acc) headers["ChatGPT-Account-Id"] = acc;
    const lang = document.documentElement.lang;
    if (lang) headers["OAI-Language"] = lang;
    return headers;
  }

  async function chatgptRequest(url, { method, body } = {}) {
    let token = null;
    try {
      token = await getToken();
    } catch {
      token = null;
    }
    let saw429 = false;
    for (let attempt = 0; attempt < 3; attempt++) {
      const headers = {
        Accept: "application/json",
        "Content-Type": "application/json",
      };
      if (token) Object.assign(headers, apiHeaders(token));
      const res = await fetch(url, {
        method,
        credentials: "include",
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
      if (res.ok) return { ok: true, rateLimited: false };
      if (res.status === 401 && attempt === 0) {
        try {
          token = await getToken(true);
        } catch {
          token = null;
        }
        continue;
      }
      if (res.status === 429) {
        saw429 = true;
        if (attempt >= 1) break;
        const retryHeader = Number(res.headers?.get?.("retry-after"));
        const waitMs = Number.isFinite(retryHeader) && retryHeader > 0
          ? Math.min(retryHeader * 1000, 5000)
          : 600;
        await sleep(waitMs);
        continue;
      }
      if (res.status >= 500) {
        await sleep(400 * 2 ** attempt);
        continue;
      }
      return { ok: false, rateLimited: false };
    }
    return { ok: false, rateLimited: saw429 };
  }

  async function chatgptFetch(url, opts) {
    const r = await chatgptRequest(url, opts);
    return r.ok;
  }

  async function deleteOneWithStatus(id) {
    return chatgptRequest("/backend-api/conversation/" + encodeURIComponent(id), {
      method: "PATCH",
      body: { is_visible: false },
    });
  }

  async function deleteOne(id) {
    const r = await deleteOneWithStatus(id);
    return r.ok;
  }

  async function clickNativeDelete(owner) {
    if (!owner) return false;
    const more = findRowActionAnchor(owner);
    if (!more) return false;
    more.click();
    const deadline = Date.now() + 2000;
    while (Date.now() < deadline) {
      const item = [...document.querySelectorAll('[role="menuitem"]')].find((el) => {
        const t = textOf(el);
        return /删除项目|Delete project|删除对话|Delete chat|^删除$|^Delete$|^刪除$/i.test(t);
      });
      if (item) {
        item.click();
        const d2 = Date.now() + 2000;
        while (Date.now() < d2) {
          const confirm =
            document.querySelector(
              '[data-testid="delete-conversation-confirm-button"], [data-testid="confirm-delete-button"]'
            ) ||
            [...document.querySelectorAll("button")].find((b) => {
              if (b.closest('[role="menuitem"]')) return false;
              return /^(删除项目|Delete project|删除|刪除|Delete)$/i.test(textOf(b));
            });
          if (confirm) {
            confirm.click();
            return true;
          }
          await sleep(40);
        }
        return true;
      }
      await sleep(40);
    }
    return false;
  }

  async function deleteProject(id, owner) {
    if (id && !id.startsWith("name:")) {
      const enc = encodeURIComponent(id);
      const tries = [
        { method: "DELETE", url: "/backend-api/gizmos/" + enc },
        { method: "DELETE", url: "/backend-api/projects/" + enc },
        { method: "POST", url: "/backend-api/gizmos/" + enc + "/delete" },
        { method: "PATCH", url: "/backend-api/gizmos/" + enc, body: { is_visible: false } },
      ];
      for (const t of tries) {
        if (await chatgptFetch(t.url, t)) return true;
      }
    }
    return clickNativeDelete(owner);
  }

  async function deleteRow(kind, id) {
    if (!id || gone(id)) return;
    disarm();
    const btn = document.querySelector(`.cgbd-row-del[data-cgbd-id="${CSS.escape(id)}"]`);
    const owner =
      btn?.closest("[data-cgbd-id]") ||
      document.querySelector(`[data-cgbd-id="${CSS.escape(id)}"]`);
    const optimistic = kind === "chat";
    if (optimistic) {
      model.pending.add(id);
      hideRow(id);
      paint();
    } else if (btn) {
      btn.classList.add("is-busy");
    }
    let ok = false;
    try {
      ok = kind === "project" ? await deleteProject(id, owner) : await deleteOne(id);
    } finally {
      if (!optimistic) btn?.classList.remove("is-busy");
    }
    model.pending.delete(id);
    if (!ok) {
      warn("delete " + kind + " " + id, new Error("request failed"));
      if (optimistic) {
        showRow(id);
        sync();
      }
      return;
    }
    model.deleted.add(id);
    model.selected.delete(id);
    hideRow(id);
    const path = location.pathname;
    if (kind === "chat" && currentId() === id) location.assign("/");
    else if (kind === "project" && path.includes(id)) location.assign("/");
    else paint();
  }

  async function mapPool(items, limit, fn) {
    let i = 0;
    const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (i < items.length) {
        const idx = i++;
        await fn(items[idx]);
      }
    });
    await Promise.all(workers);
  }

  async function executeBatchDelete(ids) {
    if (isDeleting() || !ids.length) return;
    const opened = currentId();
    for (const id of ids) {
      model.pending.add(id);
      hideRow(id);
    }
    model.selected.clear();
    model.lastId = null;
    model.phase = PHASE.DELETING;
    sync();

    const failed = [];
    let rateLimited = false;
    let dispatched = 0;
    try {
      await mapPool(ids, 5, async (id) => {
        const order = dispatched++;
        if (order >= 5) await sleep(200);
        if (rateLimited) {
          failed.push(id);
          return;
        }
        try {
          const res = await deleteOneWithStatus(id);
          if (res.ok) model.deleted.add(id);
          else {
            if (res.rateLimited) rateLimited = true;
            failed.push(id);
          }
        } catch {
          failed.push(id);
        }
      });
    } finally {
      model.phase = PHASE.IDLE;
    }
    for (const id of ids) model.pending.delete(id);
    for (const id of failed) showRow(id);
    if (failed.length) warn("delete batch", new Error(failed.length + " of " + ids.length + " failed"));
    if (opened && model.deleted.has(opened)) {
      location.assign("/");
      return;
    }
    sync();
  }

  /* --- Event wiring -------------------------------------------------------- */

  function stop(e) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
  }

  enterBtn.addEventListener("click", (e) => {
    stop(e);
    enterSelect();
  });

  closeBtn.addEventListener("click", (e) => {
    stop(e);
    exitSelect();
  });

  delBtn.addEventListener("click", (e) => {
    stop(e);
    requestBatchDelete();
  });

  allBtn.addEventListener("click", (e) => {
    stop(e);
    toggleSelectAll();
  });

  document.addEventListener(
    "click",
    (e) => {
      if (!(e.target instanceof Element)) return;
      const rowDel = e.target.closest(".cgbd-row-del");
      if (rowDel) {
        stop(e);
        deleteRow(rowDel.dataset.cgbdKind, rowDel.dataset.cgbdId);
        return;
      }
      if (!isSelecting() || isDeleting()) return;
      if (e.target.closest(".cgbd-tools")) return;
      const owner = e.target.closest('[data-cgbd-kind="chat"][data-cgbd-id]');
      if (!owner) {
        if (isArmed()) {
          disarm();
          paint();
        }
        return;
      }
      stop(e);
      toggle(owner.dataset.cgbdId, e.shiftKey);
    },
    true
  );

  document.addEventListener("keydown", (e) => {
    if (!isSelecting() || isDeleting()) return;
    if (e.key === "Escape") {
      e.preventDefault();
      if (isArmed()) {
        disarm();
        paint();
      } else {
        exitSelect();
      }
      return;
    }
    if (editableTarget(e.target)) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "a") {
      e.preventDefault();
      toggleSelectAll();
      return;
    }
    if (e.key === "Delete" || e.key === "Backspace" || (e.key === "Enter" && isArmed())) {
      const hasSel = visibleIds().some((id) => model.selected.has(id));
      if (!hasSel) return;
      e.preventDefault();
      requestBatchDelete();
    }
  });

  const obs = new MutationObserver(() => {
    if (syncing) {
      pending = true;
      return;
    }
    schedule(60);
  });
  obs.observe(document.documentElement, { childList: true, subtree: true });

  sync();
  setInterval(() => {
    if (document.hidden) return;
    sync();
  }, 1500);
})();
