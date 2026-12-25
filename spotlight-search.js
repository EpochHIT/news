/**
 * V3 Apple Spotlight Liquid-Glass Aggregated Search for EpochHIT/news
 * - Live indexes all rendered content (Top Story, Hot Notes, arXiv Papers,
 *   Markets, Private Watch, Study Trace, Archive, FIELD, sections).
 * - Dual-layer search: up to 6 ranked site hits + 7 web & open-source engines.
 * - Keyboard first: `/`, `Cmd/Ctrl+K`, `↑/↓`, `Enter`, `Esc`.
 * - Integrates silently with SHA-256 passphrase gate in birthday-ritual.js.
 */
(() => {
  "use strict";

  const wrap = document.getElementById("spotlight-wrap");
  const form = document.getElementById("spotlight-form");
  const input = document.getElementById("spotlight-input");
  const clearBtn = document.getElementById("spotlight-clear");
  const submitBtn = document.getElementById("spotlight-submit");
  const dropdown = document.getElementById("spotlight-dropdown");

  if (!wrap || !form || !input || !dropdown) return;

  const WEB_ENGINES = [
    {
      id: "google",
      label: "Google",
      dot: "#60a5fa",
      url: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`
    },
    {
      id: "youtube",
      label: "YouTube",
      dot: "#f87171",
      url: (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`
    },
    {
      id: "bilibili",
      label: "Bilibili",
      dot: "#38bdf8",
      url: (q) => `https://search.bilibili.com/all?keyword=${encodeURIComponent(q)}`
    },
    {
      id: "alphaxiv",
      label: "alphaXiv",
      dot: "#72f0c8",
      url: (q) => `https://www.alphaxiv.org/search?q=${encodeURIComponent(q)}`
    },
    {
      id: "github",
      label: "GitHub",
      dot: "#cbd5e1",
      url: (q) => `https://github.com/search?q=${encodeURIComponent(q)}`
    },
    {
      id: "pixabay",
      label: "免费开源音乐 (Pixabay)",
      dot: "#f5c56b",
      url: (q) => `https://pixabay.com/music/search/${encodeURIComponent(q)}/`
    },
    {
      id: "wikimedia",
      label: "Wikimedia 开源图音",
      dot: "#a7f3d0",
      url: (q) => `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(q)}`
    }
  ];

  const QUICK_JUMPS = [
    { label: "Lead 头条", target: "#lead" },
    { label: "Hot Notes 要闻", target: "#hot-notes" },
    { label: "Markets 行情", target: "#markets" },
    { label: "Research 论文", target: "#research" },
    { label: "Study Trace 研学", target: "#study-archive" },
    { label: "FIELD 场域 ↗", href: "index/" }
  ];

  let siteIndex = [];
  let isOpen = false;
  let selectedIndex = 0;
  let passphraseMatched = false;
  let hashCheckSeq = 0;
  let activeActions = [];

  /* =========================================================================
   * Helpers
   * ========================================================================= */
  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function highlightMatch(text, query) {
    const raw = String(text || "");
    const q = String(query || "").trim();
    if (!q) return escapeHtml(raw);
    const tokens = q.split(/\s+/).filter((t) => t.length >= 1).slice(0, 4);
    if (!tokens.length) return escapeHtml(raw);
    const pattern = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
    const regex = new RegExp(`(${pattern})`, "gi");
    const parts = raw.split(regex);
    return parts
      .map((part, idx) => (idx % 2 === 1 ? `<mark>${escapeHtml(part)}</mark>` : escapeHtml(part)))
      .join("");
  }

  function openExternal(url) {
    if (!url) return;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function locateAndGlow(elOrSelector) {
    const target = typeof elOrSelector === "string" ? document.querySelector(elOrSelector) : elOrSelector;
    if (!target) return false;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.classList.remove("spotlight-target-glow");
    void target.offsetWidth;
    target.classList.add("spotlight-target-glow");
    clearTimeout(target._spGlowTimer);
    target._spGlowTimer = setTimeout(() => {
      target.classList.remove("spotlight-target-glow");
    }, 1550);
    return true;
  }

  /* =========================================================================
   * Live Full-Site Indexer
   * ========================================================================= */
  function rebuildIndex() {
    const feed = window.__EPOCH_NEWS_FEED__ || {};
    const items = [];
    const seen = new Set();

    function pushItem(entry) {
      const title = String(entry.title || "").trim();
      if (!title) return;
      const key = `${entry.category}:${title.toLowerCase()}:${entry.externalUrl || ""}`;
      if (seen.has(key)) return;
      seen.add(key);
      items.push({
        category: entry.category,
        title,
        subtitle: String(entry.subtitle || "").trim(),
        keywords: String(entry.keywords || "").trim(),
        mode: entry.mode || "locate", // "locate" | "external" | "internal" | "action"
        targetEl: entry.targetEl || null,
        externalUrl: entry.externalUrl || "",
        internalHref: entry.internalHref || "",
        onRun: entry.onRun || null,
        priority: entry.priority || 0
      });
    }

    // 1. FIELD Entry & Page Modules
    pushItem({
      category: "FIELD",
      title: "FIELD · Visual Archive",
      subtitle: "Funds · machines · policy files · 视觉与机械档案场域",
      keywords: "field index visual archive funds machines files 场域 图库 政策 赛车 火箭",
      mode: "internal",
      targetEl: document.getElementById("public-index"),
      internalHref: "index/",
      priority: 10
    });

    const sectionDefs = [
      { sel: "#lead", cat: "Section", title: "Lead · Top Story & Image Field", sub: "每日头条与视觉画板", kw: "lead top story image field 头条 壁纸 视觉" },
      { sel: "#hot-notes", cat: "Section", title: "Hot Notes · 今日要闻流", sub: "Readable events from daily news stream", kw: "hot notes news stream 新闻 要闻 资讯" },
      { sel: "#markets", cat: "Section", title: "Markets · World Economy & K-Line", sub: "AI, China, US, Hong Kong, commodities", kw: "markets economy finance stock k-line 市场 股市 宏观 经济 行情" },
      { sel: "#research", cat: "Section", title: "Research Lens · arXiv 论文追踪", sub: "Robotics, embodied AI, and systems", kw: "research arxiv paper robotics embodied ai 论文 学术 具身智能 机器人" },
      { sel: "#study-archive", cat: "Section", title: "Study Trace & Archive · 研学与藏品", sub: "Automation, perception, art, history, life", kw: "study trace archive art history 研学 资料 艺术 历史 归档" }
    ];
    for (const s of sectionDefs) {
      pushItem({
        category: s.cat,
        title: s.title,
        subtitle: s.sub,
        keywords: s.kw,
        mode: "locate",
        targetEl: document.querySelector(s.sel),
        priority: 4
      });
    }

    const lightBtn = document.getElementById("light-toggle");
    if (lightBtn) {
      pushItem({
        category: "Theme",
        title: "切换日间纸张 / 夜间深空主题",
        subtitle: "Toggle Light / Dark Field appearance",
        keywords: "light dark theme mode daylight 日间 夜间 浅色 深色 主题 切换",
        mode: "action",
        onRun: () => lightBtn.click(),
        priority: 3
      });
    }

    // 2. Top Story
    const notes = feed.resolvedNotes || feed.notes || feed.fallbackNotes || [];
    const leadNote = notes[0];
    const featureEl = document.getElementById("feature-news");
    const featureTitle = leadNote?.title || document.getElementById("feature-title")?.textContent?.trim();
    if (featureTitle && featureTitle !== "Loading today's lead story") {
      pushItem({
        category: "Top Story",
        title: featureTitle,
        subtitle: leadNote?.summary || document.getElementById("feature-summary")?.textContent?.trim() || "",
        keywords: [leadNote?.source, leadNote?.time, "top story lead 头条"].filter(Boolean).join(" "),
        mode: "locate",
        targetEl: featureEl,
        externalUrl: leadNote?.url || document.getElementById("feature-link")?.href || "",
        priority: 8
      });
    }

    // 3. Hot Notes (Rendered cards + extra feed notes)
    const renderedNoteCards = Array.from(document.querySelectorAll("#notes .news-card"));
    const extraNotes = notes.slice(1);
    if (extraNotes.length) {
      extraNotes.forEach((note, idx) => {
        const cardEl = renderedNoteCards[idx] || null;
        pushItem({
          category: "Hot Notes",
          title: note.title,
          subtitle: note.summary || [note.source, note.time].filter(Boolean).join(" · "),
          keywords: [note.source, note.time, note.index, "news note 新闻"].filter(Boolean).join(" "),
          mode: note.url ? "external" : "locate",
          targetEl: cardEl,
          externalUrl: note.url || "",
          priority: 6
        });
      });
    } else {
      renderedNoteCards.forEach((card) => {
        const title = card.querySelector("h3")?.textContent?.trim();
        const sub = card.querySelector("p")?.textContent?.trim();
        const url = card.getAttribute("href") || "";
        pushItem({
          category: "Hot Notes",
          title,
          subtitle: sub,
          keywords: card.querySelector("em")?.textContent?.trim() || "",
          mode: url && url !== "#" ? "external" : "locate",
          targetEl: card,
          externalUrl: url,
          priority: 6
        });
      });
    }

    // 4. Markets (Tickers + Keywords)
    const markets = feed.finance?.markets || [];
    const renderedTickers = Array.from(document.querySelectorAll("#ticker-grid .ticker-card"));
    if (markets.length) {
      markets.forEach((m, idx) => {
        const up = Number(m.change || 0) >= 0;
        const pctText = `${up ? "+" : ""}${Number(m.change || 0).toFixed(2)}% (1M)`;
        pushItem({
          category: "Markets",
          title: `${m.label || m.symbol} (${m.symbol})`,
          subtitle: `${m.group || "Market"} · ${m.price ?? ""} ${m.currency || ""} · ${pctText}`.trim(),
          keywords: `${m.symbol} ${m.label} ${m.group} market ticker stock 股票 行情 市场`,
          mode: renderedTickers[idx] ? "locate" : "external",
          targetEl: renderedTickers[idx] || document.getElementById("markets"),
          externalUrl: m.url || "",
          priority: 9
        });
      });
    } else {
      renderedTickers.forEach((card) => {
        const title = card.querySelector("h3")?.textContent?.trim();
        const grp = card.querySelector("span")?.textContent?.trim();
        const price = card.querySelector("strong")?.textContent?.trim();
        pushItem({
          category: "Markets",
          title,
          subtitle: [grp, price].filter(Boolean).join(" · "),
          keywords: `${grp} market ticker`,
          mode: "locate",
          targetEl: card,
          externalUrl: card.getAttribute("href") || "",
          priority: 9
        });
      });
    }

    // 5. Private Watch & Finance Sources
    const privateWatch = feed.finance?.privateWatch || [];
    const privateEls = Array.from(document.querySelectorAll("#private-watch a"));
    if (privateWatch.length) {
      privateWatch.forEach((pw, idx) => {
        pushItem({
          category: "Private Watch",
          title: pw.label || pw.title,
          subtitle: pw.summary || "Private company watch",
          keywords: `${pw.label} private watch 未上市 关注`,
          mode: pw.url ? "external" : "locate",
          targetEl: privateEls[idx] || document.getElementById("private-watch"),
          externalUrl: pw.url || "",
          priority: 7
        });
      });
    } else {
      privateEls.forEach((el) => {
        pushItem({
          category: "Private Watch",
          title: el.querySelector("strong")?.textContent?.trim() || el.querySelector("span")?.textContent?.trim(),
          subtitle: el.querySelector("p")?.textContent?.trim() || "",
          keywords: "private watch",
          mode: "external",
          targetEl: el,
          externalUrl: el.getAttribute("href") || "",
          priority: 7
        });
      });
    }

    document.querySelectorAll("#finance-sources a").forEach((el) => {
      pushItem({
        category: "Markets",
        title: el.querySelector("strong")?.textContent?.trim() || el.querySelector("span")?.textContent?.trim(),
        subtitle: el.querySelector("span")?.textContent?.trim() || "Market data source",
        keywords: "finance data source macro",
        mode: "external",
        targetEl: el,
        externalUrl: el.getAttribute("href") || "",
        priority: 3
      });
    });

    // 6. arXiv Papers
    const papers = feed.academic?.papers || [];
    const paperEls = Array.from(document.querySelectorAll("#paper-list .paper-card"));
    if (papers.length) {
      papers.forEach((p, idx) => {
        const authors = (p.authors || []).join(", ");
        const cats = (p.categories || []).join(" ");
        pushItem({
          category: "arXiv",
          title: p.title,
          subtitle: [authors, p.published, p.summary].filter(Boolean).join(" · "),
          keywords: `${cats} ${authors} arxiv alphaxiv paper 论文 机器人`,
          mode: "external",
          targetEl: paperEls[idx] || null,
          externalUrl: p.alphaxiv || p.arxiv || p.pdf || "",
          priority: 8
        });
      });
    } else {
      paperEls.forEach((card) => {
        pushItem({
          category: "arXiv",
          title: card.querySelector("h3")?.textContent?.trim(),
          subtitle: card.querySelector("p")?.textContent?.trim() || "",
          keywords: card.querySelector("em")?.textContent?.trim() || "arxiv paper",
          mode: "external",
          targetEl: card,
          externalUrl: card.getAttribute("href") || "",
          priority: 7
        });
      });
    }

    // 7. Study Trace (Resources, Projects, Awards, Lanes)
    const studyContainers = [
      { sel: "#resource-list a", cat: "Study Trace", prio: 6 },
      { sel: "#project-list a", cat: "Study Trace", prio: 6 },
      { sel: "#award-list a", cat: "Study Trace", prio: 5 },
      { sel: "#study-source-grid a", cat: "Study Trace", prio: 5 }
    ];
    for (const c of studyContainers) {
      document.querySelectorAll(c.sel).forEach((el) => {
        const badge = el.querySelector("span")?.textContent?.trim() || "";
        const heading = el.querySelector("strong")?.textContent?.trim() || badge;
        const summary = el.querySelector("p")?.textContent?.trim() || "";
        pushItem({
          category: c.cat,
          title: heading,
          subtitle: [badge, summary].filter(Boolean).join(" · "),
          keywords: `${badge} ${heading} study trace research open source 研学 资源`,
          mode: "external",
          targetEl: el,
          externalUrl: el.getAttribute("href") || "",
          priority: c.prio
        });
      });
    }

    document.querySelectorAll("#lane-list span").forEach((el) => {
      const lane = el.textContent?.trim();
      if (!lane) return;
      pushItem({
        category: "Research",
        title: lane,
        subtitle: "Research lane focus",
        keywords: `${lane} lane research 方向`,
        mode: "locate",
        targetEl: el,
        priority: 3
      });
    });

    // 8. Archive & Wallpapers
    const archiveItems = feed.archive?.items || [];
    const archiveEls = Array.from(document.querySelectorAll("#archive-grid .archive-card"));
    if (archiveItems.length) {
      archiveItems.forEach((a, idx) => {
        pushItem({
          category: "Archive",
          title: a.title,
          subtitle: [a.label, a.summary, a.meta].filter(Boolean).join(" · "),
          keywords: `${a.label} ${a.meta} archive art history nasa met 藏品 艺术 历史`,
          mode: a.url ? "external" : "locate",
          targetEl: archiveEls[idx] || document.getElementById("study-archive"),
          externalUrl: a.url || "",
          priority: 6
        });
      });
    } else {
      archiveEls.forEach((card) => {
        pushItem({
          category: "Archive",
          title: card.querySelector("h3")?.textContent?.trim(),
          subtitle: card.querySelector("p")?.textContent?.trim() || "",
          keywords: card.querySelector("span")?.textContent?.trim() || "archive",
          mode: "external",
          targetEl: card,
          externalUrl: card.getAttribute("href") || "",
          priority: 5
        });
      });
    }

    document.querySelectorAll("#archive-source-grid a").forEach((el) => {
      const badge = el.querySelector("span")?.textContent?.trim() || "";
      const heading = el.querySelector("strong")?.textContent?.trim() || badge;
      const summary = el.querySelector("p")?.textContent?.trim() || "";
      pushItem({
        category: "Archive",
        title: heading,
        subtitle: [badge, summary].filter(Boolean).join(" · "),
        keywords: `${badge} archive source 档案`,
        mode: "external",
        targetEl: el,
        externalUrl: el.getAttribute("href") || "",
        priority: 4
      });
    });

    (feed.wallpapers || []).slice(0, 5).forEach((wp) => {
      pushItem({
        category: "Image Field",
        title: wp.title || "Daily visual",
        subtitle: wp.caption || "Daily image board",
        keywords: "wallpaper visual image field 壁纸 视觉",
        mode: "locate",
        targetEl: document.getElementById("image-main"),
        priority: 3
      });
    });

    siteIndex = items;
  }

  /* =========================================================================
   * Ranked Matching Engine (Max 6 Best Site Hits)
   * ========================================================================= */
  function searchSite(rawQuery) {
    const q = String(rawQuery || "").trim().toLowerCase();
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);

    const scored = [];
    for (const item of siteIndex) {
      const titleL = item.title.toLowerCase();
      const catL = item.category.toLowerCase();
      const subL = item.subtitle.toLowerCase();
      const kwL = item.keywords.toLowerCase();
      const hay = `${titleL} ${catL} ${kwL} ${subL}`;

      let allMatch = true;
      let score = item.priority;

      if (titleL === q) score += 120;
      else if (titleL.startsWith(q)) score += 70;
      else if (titleL.includes(q)) score += 48;

      for (const tok of tokens) {
        if (!hay.includes(tok)) {
          allMatch = false;
          break;
        }
        if (titleL.includes(tok)) score += 26;
        else if (catL.includes(tok) || kwL.includes(tok)) score += 15;
        else score += 8;
      }

      if (allMatch) {
        scored.push({ item, score });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 6).map((entry) => entry.item);
  }

  /* =========================================================================
   * Execute Selected Item / Unlock Ritual
   * ========================================================================= */
  function closeDropdown(shouldBlur = false) {
    isOpen = false;
    dropdown.hidden = true;
    input.setAttribute("aria-expanded", "false");
    if (shouldBlur) {
      input.blur();
      form.classList.remove("is-focused");
    }
  }

  function triggerPassphraseUnlock() {
    const ritual = window.__EPOCH_RITUAL__;
    if (!ritual?.isActive?.()) return false;
    closeDropdown(true);
    input.value = "";
    passphraseMatched = false;
    syncInputState();
    ritual.arm();
    return true;
  }

  function executeSiteItem(item) {
    closeDropdown(true);
    if (item.mode === "action" && typeof item.onRun === "function") {
      item.onRun();
      return;
    }
    if (item.mode === "internal" && item.internalHref) {
      window.location.href = item.internalHref;
      return;
    }
    if (item.mode === "external" && item.externalUrl) {
      if (item.targetEl) locateAndGlow(item.targetEl);
      openExternal(item.externalUrl);
      return;
    }
    if (item.targetEl) {
      locateAndGlow(item.targetEl);
      return;
    }
    if (item.externalUrl) {
      openExternal(item.externalUrl);
    }
  }

  /* =========================================================================
   * Render Liquid-Glass Dropdown
   * ========================================================================= */
  function renderDropdown() {
    if (!isOpen) return;

    const raw = input.value;
    const q = raw.trim();
    activeActions = [];
    let html = "";

    if (!q) {
      // Quiet Quick-Jump Tray when focused with empty input
      html += `
        <div class="sp-section">
          <div class="sp-group-head">
            <span>Quick Jump · 站内模块</span>
            <span>/ 或 ⌘K 呼出</span>
          </div>
          <div class="sp-quick-grid">
            ${QUICK_JUMPS.map((j, idx) => {
              const actionIdx = activeActions.length;
              activeActions.push({
                run: () => {
                  closeDropdown(true);
                  if (j.href) window.location.href = j.href;
                  else locateAndGlow(j.target);
                }
              });
              const sel = actionIdx === selectedIndex ? " is-selected" : "";
              return `<button type="button" class="sp-web-pill${sel}" data-act-idx="${actionIdx}">
                <span class="sp-web-dot" style="--dot-color:${idx % 2 === 0 ? "var(--accent)" : "var(--warm)"}"></span>
                <span>${escapeHtml(j.label)}</span>
              </button>`;
            }).join("")}
          </div>
          <div class="sp-quick-tip">支持站内实时检索（头条 / 要闻 / arXiv / 行情 / 归档）及 Google · YouTube · Bilibili · alphaXiv · GitHub · Pixabay · Wikimedia 一键直达。</div>
        </div>
      `;
      dropdown.innerHTML = html;
      bindDropdownHandlers();
      return;
    }

    // 1. Optional Special Passphrase Unlock Card (Pinned at Index 0 when matched!)
    if (passphraseMatched && window.__EPOCH_RITUAL__?.isActive?.()) {
      const actionIdx = activeActions.length;
      activeActions.push({ run: triggerPassphraseUnlock });
      const alreadyArmed = window.__EPOCH_RITUAL__?.isArmed?.();
      const sel = actionIdx === selectedIndex ? " is-selected" : "";
      html += `
        <div class="sp-section">
          <button type="button" class="sp-secret-item${sel}" data-act-idx="${actionIdx}" role="option" aria-selected="${actionIdx === selectedIndex}">
            <span class="sp-secret-title">${
              alreadyArmed
                ? "✨ 今日暗号已解锁 · 轻点页面空白处继续触发"
                : "✨ 似乎输入了一句特别的暗号 · 按回车解锁"
            }</span>
            <span class="sp-secret-key">Enter ↵</span>
          </button>
        </div>
      `;
    }

    // 2. Live Site Matches (Up to 6)
    const siteHits = searchSite(q);
    if (siteHits.length) {
      html += `<div class="sp-section"><div class="sp-group-head"><span>On This Page · 站内精准匹配</span><span>${siteHits.length} 条</span></div><div class="sp-results-list">`;
      for (const item of siteHits) {
        const actionIdx = activeActions.length;
        activeActions.push({ run: () => executeSiteItem(item) });
        const sel = actionIdx === selectedIndex ? " is-selected" : "";
        const isExt = item.mode === "external" && item.externalUrl;
        const primaryHint = item.mode === "internal"
          ? "进入 ↗"
          : item.mode === "action"
            ? "执行 ↵"
            : isExt
              ? "新标签 ↗"
              : "定位 ↵";

        // Secondary quick action chip (locate on page for external cards, or open external link for located cards)
        let secondaryChip = "";
        if (isExt && item.targetEl) {
          secondaryChip = `<span class="sp-action-chip" data-secondary-locate="${actionIdx}" title="平滑滚动并高亮站内卡片">定位</span>`;
        } else if (!isExt && item.externalUrl && item.mode !== "internal") {
          secondaryChip = `<span class="sp-action-chip" data-secondary-open="${actionIdx}" title="新标签打开源链接">源链接 ↗</span>`;
        }

        html += `
          <div class="sp-item${sel}" data-act-idx="${actionIdx}" role="option" aria-selected="${actionIdx === selectedIndex}" tabindex="-1">
            <div class="sp-item-main">
              <div class="sp-item-top">
                <span class="sp-badge">${escapeHtml(item.category)}</span>
                <span class="sp-title">${highlightMatch(item.title, q)}</span>
              </div>
              ${item.subtitle ? `<span class="sp-sub">${highlightMatch(item.subtitle, q)}</span>` : ""}
            </div>
            <div class="sp-item-actions">
              ${secondaryChip}
              <span class="sp-action-chip">${primaryHint}</span>
            </div>
          </div>
        `;
      }
      html += `</div></div>`;
    } else if (!passphraseMatched) {
      html += `
        <div class="sp-section">
          <div class="sp-empty">站内暂无「<strong>${escapeHtml(q)}</strong>」的直接匹配 · 按 <strong>Enter</strong> 默认直达 Google 搜索</div>
        </div>
      `;
    }

    // 3. Aggregated Global & Open-Source Search Engines (Always visible when query non-empty)
    const googleIsDefault = !passphraseMatched && siteHits.length === 0;
    html += `
      <div class="sp-web-section">
        <div class="sp-group-head">
          <span>Web & Open Resources · 全网与免费开源直搜</span>
          <span>${googleIsDefault ? "Enter 直达 Google" : "点击或 ↑↓ 选择"}</span>
        </div>
        <div class="sp-web-pills">
          ${WEB_ENGINES.map((eng) => {
            const actionIdx = activeActions.length;
            activeActions.push({
              run: () => {
                closeDropdown(true);
                openExternal(eng.url(q));
              }
            });
            const sel = actionIdx === selectedIndex ? " is-selected" : "";
            const defaultMark = googleIsDefault && eng.id === "google" ? `<span class="sp-web-default">↵</span>` : "";
            return `<button type="button" class="sp-web-pill${sel}" data-act-idx="${actionIdx}" role="option" aria-selected="${actionIdx === selectedIndex}">
              <span class="sp-web-dot" style="--dot-color:${eng.dot}"></span>
              <span>${escapeHtml(eng.label)}</span>
              ${defaultMark}
            </button>`;
          }).join("")}
        </div>
      </div>
    `;

    // Store siteHits on dropdown for secondary actions
    dropdown._siteHitsMap = new Map();
    const startOffset = passphraseMatched && window.__EPOCH_RITUAL__?.isActive?.() ? 1 : 0;
    siteHits.forEach((it, i) => dropdown._siteHitsMap.set(startOffset + i, it));

    dropdown.innerHTML = html;
    bindDropdownHandlers();
  }

  function bindDropdownHandlers() {
    dropdown.querySelectorAll("[data-act-idx]").forEach((el) => {
      const idx = Number(el.getAttribute("data-act-idx"));
      el.addEventListener("mouseenter", () => {
        if (selectedIndex === idx) return;
        selectedIndex = idx;
        dropdown.querySelectorAll("[data-act-idx]").forEach((node) => {
          const isSel = Number(node.getAttribute("data-act-idx")) === selectedIndex;
          node.classList.toggle("is-selected", isSel);
          node.setAttribute("aria-selected", isSel ? "true" : "false");
        });
      });

      el.addEventListener("click", (e) => {
        const secLocate = e.target.closest("[data-secondary-locate]");
        if (secLocate) {
          e.stopPropagation();
          const item = dropdown._siteHitsMap?.get(Number(secLocate.getAttribute("data-secondary-locate")));
          if (item?.targetEl) {
            closeDropdown(true);
            locateAndGlow(item.targetEl);
          }
          return;
        }
        const secOpen = e.target.closest("[data-secondary-open]");
        if (secOpen) {
          e.stopPropagation();
          const item = dropdown._siteHitsMap?.get(Number(secOpen.getAttribute("data-secondary-open")));
          if (item?.externalUrl) {
            closeDropdown(true);
            openExternal(item.externalUrl);
          }
          return;
        }
        activeActions[idx]?.run();
      });
    });
  }

  /* =========================================================================
   * Input & Passphrase Synchronization
   * ========================================================================= */
  function syncInputState() {
    const hasQuery = input.value.trim().length > 0;
    form.classList.toggle("has-query", hasQuery);
    if (clearBtn) clearBtn.hidden = !hasQuery;
    if (submitBtn) submitBtn.classList.toggle("liquid-metal-bezel", hasQuery);
  }

  function openDropdown() {
    isOpen = true;
    dropdown.hidden = false;
    input.setAttribute("aria-expanded", "true");
    renderDropdown();
  }

  async function refreshPassphraseCheck(rawValue) {
    const seq = ++hashCheckSeq;
    const ritual = window.__EPOCH_RITUAL__;
    if (!ritual?.isActive?.() || !rawValue.trim()) {
      passphraseMatched = false;
      return;
    }
    const matched = await ritual.checkPassphrase(rawValue);
    if (seq !== hashCheckSeq) return;
    if (matched !== passphraseMatched) {
      passphraseMatched = matched;
      if (matched) selectedIndex = 0;
      if (isOpen) renderDropdown();
    }
  }

  function focusSpotlight(selectAll = false) {
    input.focus();
    if (selectAll && input.value) input.select();
    form.classList.add("is-focused");
    openDropdown();
  }

  /* =========================================================================
   * Event Listeners
   * ========================================================================= */
  input.addEventListener("focus", () => {
    form.classList.add("is-focused");
    openDropdown();
    refreshPassphraseCheck(input.value);
  });

  input.addEventListener("blur", () => {
    form.classList.remove("is-focused");
  });

  input.addEventListener("input", () => {
    selectedIndex = 0;
    passphraseMatched = false;
    syncInputState();
    openDropdown();
    refreshPassphraseCheck(input.value);
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeDropdown(true);
      return;
    }
    if (!isOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      openDropdown();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (activeActions.length) {
        selectedIndex = (selectedIndex + 1) % activeActions.length;
        renderDropdown();
      }
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (activeActions.length) {
        selectedIndex = (selectedIndex - 1 + activeActions.length) % activeActions.length;
        renderDropdown();
      }
    }
  });

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      input.value = "";
      passphraseMatched = false;
      selectedIndex = 0;
      syncInputState();
      input.focus();
      openDropdown();
    });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) {
      focusSpotlight();
      return;
    }

    // Always verify passphrase synchronously/awaited before external fallback so fast typing + Enter never misses
    const ritual = window.__EPOCH_RITUAL__;
    if (ritual?.isActive?.()) {
      const matched = passphraseMatched || (await ritual.checkPassphrase(q));
      if (matched && (selectedIndex === 0 || !activeActions[selectedIndex])) {
        triggerPassphraseUnlock();
        return;
      }
    }

    if (isOpen && activeActions[selectedIndex]) {
      activeActions[selectedIndex].run();
      return;
    }

    // Fallback when dropdown isn't open or no site matches
    const siteHits = searchSite(q);
    if (siteHits.length) {
      executeSiteItem(siteHits[0]);
    } else {
      closeDropdown(true);
      openExternal(WEB_ENGINES[0].url(q));
    }
  });

  // Close dropdown when clicking outside Spotlight wrapper (pointerdown avoids blur-before-click race)
  document.addEventListener("pointerdown", (e) => {
    if (isOpen && !wrap.contains(e.target)) {
      closeDropdown(false);
    }
  });

  // Global keyboard shortcuts: `/` and `Cmd/Ctrl + K` and `Esc`
  document.addEventListener("keydown", (e) => {
    const tag = (e.target?.tagName || "").toLowerCase();
    const isEditable = tag === "input" || tag === "textarea" || tag === "select" || e.target?.isContentEditable;

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      focusSpotlight(true);
      return;
    }
    if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !isEditable) {
      e.preventDefault();
      focusSpotlight(false);
      return;
    }
    if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      closeDropdown(true);
    }
  });

  // Rebuild index whenever live feed finishes rendering, and re-check passphrase if ritual loads after input
  window.addEventListener("epoch:feed-ready", () => {
    rebuildIndex();
    if (isOpen) renderDropdown();
  });
  window.addEventListener("epoch:ritual-ready", () => {
    if (input.value.trim()) refreshPassphraseCheck(input.value);
  });

  syncInputState();
  rebuildIndex();
})();
