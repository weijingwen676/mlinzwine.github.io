/* ==========================================================================
   王俊崴 / Wang Junwei — portfolio behaviour
   Vanilla JS, no dependencies. Audio, film dialogues, filters, i18n, palettes.
   ========================================================================== */
(function () {
  "use strict";

  const WORKS = Array.isArray(window.WORKS) ? window.WORKS : [];
  const SITE = window.SITE || {};
  const I18N = window.I18N || {};
  const html = document.documentElement;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduceMotion = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const audio = new Audio();
  audio.preload = "none";
  audio.volume = 0.9;

  const state = {
    lang: html.dataset.lang === "en" ? "en" : "zh",
    palette: html.dataset.palette || "prussian",
    category: "all",
    query: "",
    journeyTab: 0,
    currentId: null,
    queue: [],
    queueIndex: -1,
    seeking: false,
  };

  const els = {};
  let rafId = null;
  let toastTimer = null;
  let photoIndex = 0;

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function dictionary() {
    return I18N[state.lang] || I18N.zh || {};
  }

  function t(key, vars) {
    let value = dictionary()[key];
    if (value === undefined) value = (I18N.zh && I18N.zh[key] !== undefined) ? I18N.zh[key] : key;
    return String(value).replace(/\{(\w+)\}/g, (match, name) => {
      return vars && vars[name] !== undefined ? String(vars[name]) : match;
    });
  }

  function loc(value) {
    if (value == null) return "";
    if (typeof value === "string") return value;
    return value[state.lang] || value.zh || value.en || "";
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;",
    }[character]));
  }

  function categoryById(id) {
    return (SITE.categories || []).find((category) => category.id === id) || { id, label: { zh: id, en: id }, short: { zh: id, en: id } };
  }

  function workById(id) {
    return WORKS.find((work) => work.id === id) || null;
  }

  function tagLabel(tag) {
    const entry = (SITE.tags || {})[tag];
    return entry ? loc(entry) : tag;
  }

  function pad(number, width = 2) {
    return String(number).padStart(width, "0");
  }

  function formatDuration(seconds) {
    const total = Math.max(0, Math.floor(Number(seconds) || 0));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => els.toast.classList.remove("is-visible"), 3600);
  }

  function setDialogOpen(dialog) {
    // Any open dialog already has its own top-layer focus trap; this class only
    // locks background scrolling. It must be removed when the dialog closes.
    html.classList.toggle("modal-open", Boolean(dialog));
  }

  function legacyCopy(text) {
    return new Promise((resolve, reject) => {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      area.setSelectionRange(0, area.value.length);
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (error) { ok = false; }
      area.remove();
      if (ok) resolve();
      else reject(new Error("Copy failed"));
    });
  }

  function copyText(text) {
    const value = String(text || "");
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(value).catch(() => legacyCopy(value));
    }
    return legacyCopy(value);
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  function cacheElements() {
    [
      "siteHeader", "langSwitch", "paletteOpen", "paletteDialog", "paletteClose", "paletteDone", "paletteList",
      "menuOpen", "mobileMenu", "menuClose", "loader", "filterRow", "worksSearch", "searchClear",
      "playAllButton", "worksCount", "worksGrid", "capabilityGrid", "recognitionList", "journeyTabs",
      "journeyPanels", "albumScroller", "albumsPrev", "albumsNext", "player", "playerTrack", "playerThumb",
      "playerTitle", "playerPrev", "playerPlay", "playerNext", "playerMute", "playerVolume", "playerClose",
      "playerSeek", "playerWave", "playerWaveBase", "playerWavePlayed", "playerCurrent", "playerTotal",
      "playerQueue", "videoDialog", "videoClose", "videoPlayer", "videoTitle", "videoMeta", "videoDesc",
      "videoDuration", "photoDialog", "photoClose", "photoPrev", "photoNext", "photoDialogImage", "photoDialogTitle", "photoDialogCount",
      "toast", "heroFeatureBtn", "heroFeatureTitle", "heroFeatureSubtitle", "heroFeatureTime", "heroFilmCount",
      "statWorks", "statFilms", "statReleases", "footerYear", "contactEmailChannel", "wechatChannel", "wechatValue",
    ].forEach((id) => { els[id] = document.getElementById(id); });
  }

  function init() {
    cacheElements();
    if (!WORKS.length || !els.worksGrid) return;
    if (!(SITE.palettes || []).some((palette) => palette.id === state.palette)) {
      state.palette = (SITE.palettes && SITE.palettes[0] && SITE.palettes[0].id) || "prussian";
      html.dataset.palette = state.palette;
    }
    if (state.lang !== "zh" && state.lang !== "en") state.lang = "zh";
    html.dataset.lang = state.lang;
    html.lang = state.lang === "zh" ? "zh-CN" : "en";

    applyI18n();
    renderAll();
    renderContactLinks();
    bindEvents();
    setupAudio();
    setupMediaSession();
    setupReveal();
    setupHeaderScroll();
    setupLoader();
    syncPalette();
    syncLanguageSwitch();
    syncMediaSessionLabels();
    if (state.currentId) updatePlayerLanguage();

    if (els.footerYear) els.footerYear.textContent = String(new Date().getFullYear());
    if (els.heroFeatureBtn) els.heroFeatureBtn.dataset.workId = (findFeatured() || {}).id || "damingjie";
  }

  function findFeatured() {
    return workById("damingjie") || WORKS.find((work) => work.kind === "video") || WORKS[0];
  }

  function renderContactLinks() {
    const email = SITE.links && SITE.links.email;
    if (els.contactEmailChannel) {
      const box = els.contactEmailChannel.closest(".contact-channel");
      if (email) {
        els.contactEmailChannel.href = `mailto:${String(email).trim()}`;
        els.contactEmailChannel.textContent = String(email).trim();
        if (box) box.hidden = false;
      } else if (box) {
        box.hidden = true;
      }
    }
    const wechat = SITE.links && SITE.links.wechat;
    if (els.wechatChannel && els.wechatValue) {
      const box = els.wechatChannel.closest(".contact-channel");
      if (wechat) {
        els.wechatValue.textContent = String(wechat).trim();
        if (box) box.hidden = false;
      } else if (box) {
        box.hidden = true;
      }
    }
  }

  /* ------------------------------------------------------------------------
     Static translation
     ------------------------------------------------------------------------ */
  function applyI18n() {
    html.dataset.lang = state.lang;
    html.lang = state.lang === "zh" ? "zh-CN" : "en";

    $$("[data-i18n]").forEach((element) => {
      const key = element.getAttribute("data-i18n");
      if (key && (dictionary()[key] !== undefined || (I18N.zh && I18N.zh[key] !== undefined))) {
        element.textContent = t(key);
      }
    });
    $$("[data-i18n-aria]").forEach((element) => {
      const key = element.getAttribute("data-i18n-aria");
      if (key) element.setAttribute("aria-label", t(key));
    });
    $$("[data-i18n-placeholder]").forEach((element) => {
      const key = element.getAttribute("data-i18n-placeholder");
      if (key) element.setAttribute("placeholder", t(key));
    });
    $$("[data-i18n-alt]").forEach((element) => {
      const key = element.getAttribute("data-i18n-alt");
      if (key) element.setAttribute("alt", t(key));
    });
    $$("[data-i18n-title]").forEach((element) => {
      const key = element.getAttribute("data-i18n-title");
      if (key) element.setAttribute("title", t(key));
    });

    if (els.langSwitch) {
      els.langSwitch.setAttribute("aria-label", t("lang.switchLabel"));
    }
    renderMeta();
    if (els.photoDialog && els.photoDialog.open) setPhoto(photoIndex);
  }

  function renderMeta() {
    document.title = t("meta.title");
    const set = (selector, value) => {
      const node = document.querySelector(selector);
      if (node) node.setAttribute("content", value);
    };
    set('meta[name="description"]', t("meta.description"));
    set('meta[property="og:title"]', t("meta.ogTitle"));
    set('meta[property="og:description"]', t("meta.ogDescription"));
    set('meta[name="twitter:title"]', t("meta.ogTitle"));
    set('meta[name="twitter:description"]', t("meta.ogDescription"));
  }

  /* ------------------------------------------------------------------------
     Dynamic rendering
     ------------------------------------------------------------------------ */
  function renderAll() {
    renderHero();
    renderFilters();
    renderWorks();
    renderCapabilities();
    renderRecognitions();
    renderJourney();
    renderAlbums({ preserveScroll: false });
    updatePlayerLanguage();
  }

  function renderHero() {
    const featured = findFeatured();
    if (featured) {
      if (els.heroFeatureTitle) els.heroFeatureTitle.textContent = loc(featured.title);
      if (els.heroFeatureTime) els.heroFeatureTime.textContent = formatDuration(featured.duration);
      if (els.heroFeatureBtn) {
        els.heroFeatureBtn.setAttribute("aria-label", `${t("works.watch")} ${loc(featured.title)}`);
      }
    }
    const films = WORKS.filter((work) => work.kind === "video");
    if (els.statWorks) els.statWorks.textContent = pad(WORKS.length);
    if (els.statFilms) els.statFilms.textContent = pad(films.length);
    if (els.statReleases) els.statReleases.textContent = pad((SITE.albums || []).length);
    if (els.heroFilmCount) els.heroFilmCount.textContent = pad(films.length);
  }

  function renderFilters() {
    if (!els.filterRow) return;
    const categories = SITE.categories || [];
    els.filterRow.innerHTML = categories.map((category) => {
      const count = category.id === "all" ? WORKS.length : WORKS.filter((work) => work.category === category.id).length;
      const active = state.category === category.id;
      return `<button class="filter-chip${active ? " is-active" : ""}" type="button" data-filter="${escapeHtml(category.id)}" aria-pressed="${active}">
        <span>${escapeHtml(loc(category.label))}</span><span class="filter-chip__count">${count}</span>
      </button>`;
    }).join("");
  }

  function syncFilterButtons() {
    if (!els.filterRow) return;
    $$(".filter-chip", els.filterRow).forEach((button) => {
      const active = button.dataset.filter === state.category;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function normalizeSearch(value) {
    return String(value || "").toLowerCase().normalize("NFKC").replace(/[\s\-_·•/.,，。、]+/g, "");
  }

  function searchTextFor(work) {
    const tags = (work.tags || []).map((tag) => {
      const entry = (SITE.tags || {})[tag];
      return entry ? `${entry.zh} ${entry.en}` : tag;
    });
    return normalizeSearch([
      work.id, work.title.zh, work.title.en, work.desc.zh, work.desc.en,
      work.format, work.kind, ...(work.aliases || []), ...tags,
    ].join(" "));
  }

  function filteredWorks() {
    const query = normalizeSearch(state.query);
    return WORKS.filter((work) => {
      if (state.category !== "all" && work.category !== state.category) return false;
      if (!query) return true;
      return searchTextFor(work).includes(query);
    });
  }

  function visibleAudioWorks() {
    return filteredWorks().filter((work) => work.kind === "audio");
  }

  function renderWorks() {
    if (!els.worksGrid) return;
    const visible = filteredWorks();
    const audioCount = visible.filter((work) => work.kind === "audio").length;

    if (els.worksCount) {
      els.worksCount.textContent = t("works.showing", { shown: visible.length, total: WORKS.length });
    }
    if (els.searchClear) els.searchClear.hidden = !state.query;
    if (els.playAllButton) els.playAllButton.disabled = audioCount === 0;

    if (!visible.length) {
      els.worksGrid.innerHTML = `<div class="empty-state">
        <svg class="empty-state__star" aria-hidden="true"><use href="#i-spark"></use></svg>
        <h3>${escapeHtml(t("works.emptyTitle"))}</h3>
        <p>${escapeHtml(t("works.emptyText"))}</p>
        <button class="btn btn--outline btn--small" type="button" data-reset-filters>${escapeHtml(t("works.emptyAction"))}</button>
      </div>`;
      return;
    }

    const indexById = new Map(WORKS.map((work, index) => [work.id, index + 1]));
    els.worksGrid.innerHTML = visible.map((work, position) => workCard(work, position, indexById.get(work.id))).join("");
    updateCardStates();
  }

  function workCard(work, position, globalIndex) {
    const title = loc(work.title);
    const description = loc(work.desc);
    const category = categoryById(work.category);
    const tags = (work.tags || []).slice(0, 2).map(tagLabel).join(" · ");
    const isVideo = work.kind === "video";
    const playing = !isVideo && state.currentId === work.id && !audio.paused;
    const action = isVideo ? t("works.watch") : (playing ? t("works.pause") : t("works.play"));
    const cover = isVideo ? videoCover(work, globalIndex) : artCover(work, globalIndex);
    const actionButton = isVideo
      ? `<span class="work-cover__action"><svg class="icon" aria-hidden="true"><use href="#i-play"></use></svg></span>`
      : `<span class="work-cover__action">
          <svg class="icon icon-play" aria-hidden="true"><use href="#i-play"></use></svg>
          <svg class="icon icon-pause" aria-hidden="true"><use href="#i-pause"></use></svg>
        </span>`;

    return `<article class="work-card${playing ? " is-playing" : ""}" style="--i:${Math.min(position, 16)}" data-id="${escapeHtml(work.id)}" data-kind="${work.kind}" data-category="${escapeHtml(work.category)}">
      <button class="work-card__hit" type="button" aria-label="${escapeHtml(action + " " + title)}"></button>
      <div class="work-cover ${isVideo ? "work-cover--video" : "work-cover--art work-cover--" + work.category}">
        ${cover}
        <div class="work-cover__top">
          <span class="work-cover__category">${escapeHtml(loc(category.short))}</span>
          <span class="work-cover__format">${escapeHtml(work.format)}</span>
        </div>
        <span class="work-cover__number">${pad(globalIndex)}</span>
        ${actionButton}
      </div>
      <div class="work-card__body">
        <div class="work-card__meta">
          <span>${escapeHtml(tags || loc(category.label))}</span>
          <span>${escapeHtml(formatDuration(work.duration))}</span>
        </div>
        <h3 class="work-card__title">${escapeHtml(title)}</h3>
        <p class="work-card__desc">${escapeHtml(description)}</p>
      </div>
    </article>`;
  }

  function videoCover(work, index) {
    return `<img src="${escapeHtml(work.poster)}" alt="" loading="${index <= 5 ? "eager" : "lazy"}" decoding="async" style="object-position:${escapeHtml(work.posterPosition || "center")}">
      <span class="work-cover__veil"></span>`;
  }

  function hashString(value) {
    let hash = 0;
    for (let i = 0; i < value.length; i += 1) {
      hash = ((hash << 5) - hash) + value.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }

  function resampleWave(wave, count) {
    const source = Array.isArray(wave) && wave.length ? wave : Array.from({ length: 24 }, (_, i) => 35 + ((i * 17) % 48));
    if (count <= 1) return [source[0]];
    const output = [];
    for (let i = 0; i < count; i += 1) {
      const index = Math.round((i * (source.length - 1)) / (count - 1));
      output.push(source[index]);
    }
    return output;
  }

  function artBars(wave, count, x, baseY, width, maxHeight) {
    const values = resampleWave(wave, count);
    const step = width / count;
    const barWidth = Math.max(1.2, step * 0.56);
    return `<g class="art-wave">` + values.map((value, index) => {
      const height = 5 + (value / 100) * maxHeight;
      return `<rect x="${(x + index * step).toFixed(2)}" y="${(baseY - height).toFixed(2)}" width="${barWidth.toFixed(2)}" height="${height.toFixed(2)}" rx=".8"/>`;
    }).join("") + `</g>`;
  }

  function radialWavePath(wave, count, cx, cy, inner, outer, phase) {
    const values = resampleWave(wave, count);
    const step = (Math.PI * 2) / count;
    const parts = [];
    for (let i = 0; i < count; i += 1) {
      const angle = (phase || 0) - Math.PI / 2 + i * step;
      const value = Math.max(0, Math.min(100, Number(values[i]) || 0));
      const reach = inner + (value / 100) * (outer - inner);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      parts.push(`M${(cx + cos * inner).toFixed(2)} ${(cy + sin * inner).toFixed(2)}L${(cx + cos * reach).toFixed(2)} ${(cy + sin * reach).toFixed(2)}`);
    }
    return parts.join("");
  }

  function artThumb(work) {
    const seed = hashString(String(work && work.id || ""));
    const phase = ((seed % 360) * Math.PI) / 180;
    const pulse = radialWavePath(work && work.wave, 30, 50, 50, 16, 43, phase);
    return `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <circle cx="50" cy="50" r="43" class="art-line art-line--soft"/>
      <circle cx="50" cy="50" r="15" class="art-core"/>
      <path d="${pulse}" class="art-pulse art-pulse--thumb"/>
    </svg>`;
  }

  function artCover(work, index) {
    const seed = hashString(work.id);
    const phase = ((seed % 360) * Math.PI) / 180;
    const count = 64 + (seed % 3) * 8;
    const inner = 74 + (seed % 3) * 4;
    const outer = 148 + (seed % 3) * 6;
    const pulse = radialWavePath(work.wave, count, 200, 232, inner, outer, phase);
    const waveBars = artBars(work.wave, 44, 24, 472, 352, 46);
    let decoration = "";

    if (work.category === "screen") {
      decoration = `
        <circle cx="304" cy="118" r="146" class="art-line"/>
        <circle cx="304" cy="118" r="106" class="art-line art-line--soft"/>
        <circle cx="304" cy="118" r="68" class="art-line art-line--accent"/>
        <path d="M158 118h292M304 18v206" class="art-line"/>
        <circle cx="304" cy="118" r="4.5" class="art-fill"/>
        <circle cx="49" cy="440" r="2.4" class="art-dot"/>
      `;
    } else if (work.category === "stage") {
      decoration = `
        <path d="M-60 500V168C10 82 118 28 200 28s190 54 260 140V500" class="art-line"/>
        <path d="M28 500V185c54-45 116-73 172-73s118 28 172 73V500" class="art-line art-line--soft"/>
        <path d="M112 22v458M288 22v458" class="art-line" opacity=".16"/>
        <path d="M-10 442h420M-10 452h420" class="art-line" opacity=".2"/>
        <circle cx="200" cy="126" r="52" class="art-line art-line--accent"/>
        <circle cx="200" cy="126" r="3.4" class="art-fill"/>
      `;
    } else if (work.category === "electronic") {
      decoration = `
        <g class="art-grid">
          <path d="M60 0v500M140 0v500M220 0v500M300 0v500M380 0v500"/>
          <path d="M0 82h400M0 182h400M0 282h400M0 382h400"/>
        </g>
        <circle cx="286" cy="150" r="118" class="art-line art-line--accent"/>
        <circle cx="286" cy="150" r="82" class="art-line art-line--soft"/>
        <rect x="214" y="78" width="144" height="144" class="art-line" transform="rotate(18 286 150)"/>
        <path d="M20 364h360" class="art-line" opacity=".2"/>
        <path d="M54 66 134 144" class="art-line art-line--accent"/>
        <circle cx="93" cy="105" r="3.4" class="art-fill"/>
      `;
    } else if (work.category === "pop") {
      decoration = `
        <g opacity=".24">
          <path d="M-70 360 282 -16" stroke="var(--art-accent)" stroke-width="20"/>
          <path d="M-22 442 330 66" stroke="var(--art-ink)" stroke-width="1"/>
          <path d="M-112 294 240 -82" stroke="var(--art-ink)" stroke-width="1"/>
        </g>
        <circle cx="302" cy="122" r="132" class="art-line art-line--accent"/>
        <circle cx="302" cy="122" r="88" class="art-line"/>
        <path d="M74 92h108v108H74z" class="art-line art-line--soft" transform="rotate(12 128 146)"/>
        <circle cx="332" cy="220" r="3.6" class="art-fill"/>
      `;
    } else {
      decoration = `
        <path d="M-30 142C50 76 132 208 212 142s162-66 246 0" class="art-line art-line--soft"/>
        <path d="M-30 194C50 128 132 260 212 194s162-66 246 0" class="art-line"/>
        <path d="M-30 246C50 180 132 312 212 246s162-66 246 0" class="art-line art-line--soft"/>
        <path d="M-30 298C50 232 132 364 212 298s162-66 246 0" class="art-line" opacity=".18"/>
        <circle cx="304" cy="108" r="110" class="art-line art-line--accent" opacity=".55"/>
        <circle cx="68" cy="94" r="2.8" class="art-dot"/>
        <circle cx="336" cy="374" r="2.2" class="art-dot--soft"/>
      `;
    }

    const rotation = [-8, 0, 6][seed % 3];
    const dx = [-8, 0, 10][(seed >> 2) % 3];
    const dy = [6, 0, -6][(seed >> 4) % 3];

    return `<svg class="work-cover__art" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g transform="translate(${dx} ${dy}) rotate(${rotation} 200 250)">${decoration}</g>
      <circle cx="200" cy="232" r="66" class="art-core"/>
      <circle cx="200" cy="232" r="58" class="art-line art-line--accent"/>
      <path d="${pulse}" class="art-pulse"/>
      <circle cx="200" cy="232" r="3.4" class="art-fill"/>
      ${waveBars}
      <path d="M24 484h352" class="art-line" opacity=".18"/>
    </svg>`;
  }

  function updateCardStates() {
    if (!els.worksGrid) return;
    $$(".work-card", els.worksGrid).forEach((card) => {
      const work = workById(card.dataset.id);
      if (!work) return;
      const playing = work.kind === "audio" && state.currentId === work.id && !audio.paused;
      card.classList.toggle("is-playing", playing);
      const hit = $(".work-card__hit", card);
      if (hit) {
        const action = work.kind === "video" ? t("works.watch") : (playing ? t("works.pause") : t("works.play"));
        hit.setAttribute("aria-label", `${action} ${loc(work.title)}`);
      }
    });
  }

  /* ------------------------------------------------------------------------
     About / recognition / journey / releases
     ------------------------------------------------------------------------ */
  function renderCapabilities() {
    if (!els.capabilityGrid) return;
    els.capabilityGrid.innerHTML = (SITE.capabilities || []).map((item) => `<article class="capability-card">
      <span class="capability-card__num">${escapeHtml(item.num)}</span>
      <h3>${escapeHtml(loc(item.title))}</h3>
      <p>${escapeHtml(loc(item.body))}</p>
      <p class="capability-card__meta">${escapeHtml(loc(item.meta))}</p>
    </article>`).join("");
  }

  function renderRecognitions() {
    if (!els.recognitionList) return;
    els.recognitionList.innerHTML = (SITE.recognitions || []).map((item) => {
      const project = loc(item.project);
      return `<article class="recognition-item">
      <span class="recognition-item__year">${escapeHtml(item.year)}</span>
      <div>
        <span class="recognition-item__mark">${escapeHtml(loc(item.mark))}</span>
        <h3>${escapeHtml(loc(item.award))}</h3>
        ${project ? `<p>${escapeHtml(project)}</p>` : ""}
      </div>
    </article>`;
    }).join("");
  }

  function renderJourney() {
    const panels = SITE.journey || [];
    if (!panels.length || !els.journeyTabs || !els.journeyPanels) return;
    if (state.journeyTab < 0 || state.journeyTab >= panels.length) state.journeyTab = 0;

    els.journeyTabs.innerHTML = panels.map((panel, index) => `<button class="journey-tab" type="button" role="tab" id="journey-tab-${panel.id}" aria-controls="journey-panel-${panel.id}" aria-selected="${index === state.journeyTab}" tabindex="${index === state.journeyTab ? "0" : "-1"}" data-tab-index="${index}">
      <span class="journey-tab__num">${pad(index + 1)}</span>
      <span class="journey-tab__label">${escapeHtml(loc(panel.label))}</span>
      <span class="journey-tab__arrow" aria-hidden="true">→</span>
    </button>`).join("");

    els.journeyPanels.innerHTML = panels.map((panel, index) => `<section class="journey-panel" id="journey-panel-${panel.id}" role="tabpanel" aria-labelledby="journey-tab-${panel.id}" tabindex="0"${index === state.journeyTab ? "" : " hidden"}>
      <p class="journey-panel__summary">${escapeHtml(loc(panel.summary))}</p>
      ${(panel.items || []).map((item) => `<article class="journey-card">
        <div class="journey-card__meta">
          <span class="journey-card__tag">${escapeHtml(loc(item.tag))}</span>
          <span class="journey-card__period">${escapeHtml(loc(item.period))}</span>
        </div>
        <h3>${escapeHtml(loc(item.title))}</h3>
        <p class="journey-card__role">${escapeHtml(loc(item.role))}</p>
        <ul class="journey-card__points">${(item.points && item.points[state.lang] || item.points && item.points.zh || []).map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul>
      </article>`).join("")}
    </section>`).join("");
  }

  function selectJourneyTab(index, focusTab) {
    const panels = SITE.journey || [];
    if (!panels.length) return;
    const next = (index + panels.length) % panels.length;
    state.journeyTab = next;
    $$(".journey-tab", els.journeyTabs).forEach((tab, tabIndex) => {
      const selected = tabIndex === next;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focusTab) tab.focus();
    });
    $$(".journey-panel", els.journeyPanels).forEach((panel, panelIndex) => {
      panel.hidden = panelIndex !== next;
    });
  }

  function albumTypeLabel(type) {
    if (type === "Single") return t("discography.single");
    if (type === "Album") return t("discography.album");
    return type || "EP";
  }

  function renderAlbums(options) {
    if (!els.albumScroller) return;
    const preserveScroll = options && options.preserveScroll;
    const scrollLeft = preserveScroll ? els.albumScroller.scrollLeft : 0;
    els.albumScroller.innerHTML = (SITE.albums || []).map((album) => {
      const name = album.name;
      const cover = `assets/img/albums/${album.id}.webp`;
      const meta = `${album.year} · ${albumTypeLabel(album.type)}`;
      return `<a class="album-card" href="https://music.163.com/#/album?id=${encodeURIComponent(album.id)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(t("discography.open") + " — " + name)}">
        <span class="album-card__cover">
          <img src="${escapeHtml(cover)}" alt="${escapeHtml(t("discography.coverAlt", { name }))}" width="700" height="700" loading="lazy" decoding="async">
          <svg class="icon" aria-hidden="true"><use href="#i-arrow-up-right"></use></svg>
        </span>
        <span class="album-card__name">${escapeHtml(name)}</span>
        <span class="album-card__sub">${escapeHtml(meta)}</span>
      </a>`;
    }).join("");
    if (preserveScroll) els.albumScroller.scrollLeft = scrollLeft;
    window.requestAnimationFrame(updateAlbumArrows);
  }

  function updateAlbumArrows() {
    if (!els.albumScroller || !els.albumsPrev || !els.albumsNext) return;
    const max = Math.max(0, els.albumScroller.scrollWidth - els.albumScroller.clientWidth);
    els.albumsPrev.disabled = els.albumScroller.scrollLeft <= 2;
    els.albumsNext.disabled = els.albumScroller.scrollLeft >= max - 2;
  }

  function scrollAlbums(direction) {
    if (!els.albumScroller) return;
    const card = $(".album-card", els.albumScroller);
    const gap = parseFloat(getComputedStyle(els.albumScroller).columnGap || getComputedStyle(els.albumScroller).gap) || 20;
    const amount = card ? (card.getBoundingClientRect().width + gap) * 2 : 400;
    els.albumScroller.scrollBy({ left: amount * direction, behavior: reduceMotion ? "auto" : "smooth" });
  }

  /* ------------------------------------------------------------------------
     Language / palette
     ------------------------------------------------------------------------ */
  function syncLanguageSwitch() {
    if (els.langSwitch) els.langSwitch.setAttribute("aria-label", t("lang.switchLabel"));
    $$(".desktop-nav a").forEach((link) => {
      link.removeAttribute("aria-current");
    });
    updateActiveNav();
  }

  function setLanguage(lang) {
    if (lang !== "zh" && lang !== "en" || lang === state.lang) return;
    state.lang = lang;
    try { localStorage.setItem("wj-lang", lang); } catch (error) {}
    applyI18n();
    renderFilters();
    renderWorks();
    renderCapabilities();
    renderRecognitions();
    renderJourney();
    renderAlbums({ preserveScroll: true });
    renderHero();
    updatePlayerLanguage();
    syncLanguageSwitch();
    syncMediaSessionLabels();
    if (els.paletteDialog && els.paletteDialog.open) renderPaletteList();
  }

  function paletteById(id) {
    return (SITE.palettes || []).find((palette) => palette.id === id) || null;
  }

  function applyPalette(id) {
    const palette = paletteById(id);
    if (!palette) return;
    state.palette = id;
    html.dataset.palette = id;
    html.style.colorScheme = id === "celadon" ? "light" : "dark";
    try { localStorage.setItem("wj-palette", id); } catch (error) {}
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute("content", palette.swatches[0]);
    $$(".palette-card", els.paletteList).forEach((card) => {
      const active = card.dataset.paletteId === id;
      card.classList.toggle("is-active", active);
      card.setAttribute("aria-pressed", String(active));
    });
  }

  function syncPalette() {
    const palette = paletteById(state.palette);
    if (palette) {
      const themeColor = document.querySelector('meta[name="theme-color"]');
      if (themeColor) themeColor.setAttribute("content", palette.swatches[0]);
      html.style.colorScheme = state.palette === "celadon" ? "light" : "dark";
    }
  }

  function renderPaletteList() {
    if (!els.paletteList) return;
    els.paletteList.innerHTML = (SITE.palettes || []).map((palette, index) => {
      const active = palette.id === state.palette;
      return `<button class="palette-card${active ? " is-active" : ""}" type="button" data-palette-id="${escapeHtml(palette.id)}" aria-pressed="${active}">
        <span class="palette-card__swatches" aria-hidden="true">${palette.swatches.map((color) => `<i style="background:${escapeHtml(color)}"></i>`).join("")}</span>
        <span>
          <span class="palette-card__index">${pad(index + 1)}</span>
          <span class="palette-card__name">${escapeHtml(loc(palette.name))}</span>
          <span class="palette-card__note">${escapeHtml(loc(palette.note))}</span>
        </span>
        <span class="palette-card__check" aria-hidden="true"><svg class="icon icon--sm"><use href="#i-check"></use></svg></span>
      </button>`;
    }).join("");
  }

  /* ------------------------------------------------------------------------
     Player
     ------------------------------------------------------------------------ */
  function currentWork() {
    return state.currentId ? workById(state.currentId) : null;
  }

  function showPlayer() {
    if (!els.player) return;
    const wasHidden = els.player.hidden;
    els.player.hidden = false;
    document.body.classList.add("has-player");
    if (wasHidden) {
      window.requestAnimationFrame(() => els.player.classList.add("is-open"));
    } else {
      els.player.classList.add("is-open");
    }
  }

  function resampleBars(wave, count) {
    return resampleWave(wave, count);
  }

  function buildWaveMarkup(wave, count = 64) {
    return resampleBars(wave, count).map((value) => {
      const height = Math.max(9, Math.min(100, Math.round(value)));
      return `<span class="bar" style="height:${height}%"></span>`;
    }).join("");
  }

  function setWaveUI(wave) {
    if (!els.playerWaveBase || !els.playerWavePlayed) return;
    const markup = buildWaveMarkup(wave || []);
    els.playerWaveBase.innerHTML = markup;
    els.playerWavePlayed.innerHTML = markup;
    updateWaveProgress(0);
  }

  function updateWaveProgress(ratio) {
    if (!els.playerWavePlayed) return;
    const pct = Math.max(0, Math.min(1, Number(ratio) || 0)) * 100;
    els.playerWavePlayed.style.setProperty("--progress", `${pct}%`);
    if (els.playerWave) els.playerWave.style.setProperty("--progress", `${pct}%`);
  }

  function updatePlayerUI(work) {
    if (!work) return;
    const category = categoryById(work.category);
    if (els.playerTitle) els.playerTitle.textContent = loc(work.title);
    if (els.playerThumb) els.playerThumb.innerHTML = artThumb(work);
    if (els.playerTotal) els.playerTotal.textContent = formatDuration(work.duration);
    if (els.playerCurrent) els.playerCurrent.textContent = "0:00";
    if (els.playerSeek) {
      els.playerSeek.max = String(Number(work.duration) || 0);
      els.playerSeek.value = "0";
    }
    setWaveUI(work.wave);
    els.player.setAttribute("aria-label", t("player.label"));
    if (els.playerQueue) updateQueueLabel();
    if (els.playerTrack) els.playerTrack.setAttribute("aria-label", t("player.locate"));
    syncPlayerPlayButton();
    syncMuteButton();
    updateMediaSessionMetadata(work);
  }

  function updateQueueLabel() {
    if (!els.playerQueue) return;
    if (!state.queue.length || !state.currentId) { els.playerQueue.textContent = ""; return; }
    const index = state.queue.indexOf(state.currentId);
    const total = state.queue.length;
    els.playerQueue.textContent = index >= 0 ? t("player.queue", { current: pad(index + 1), total: pad(total) }) : "";
  }

  function syncPlayerPlayButton() {
    if (!els.playerPlay) return;
    const playing = !audio.paused;
    els.playerPlay.setAttribute("aria-label", t(playing ? "player.pause" : "player.play"));
    els.player.classList.toggle("is-playing", playing);
  }

  function syncMuteButton() {
    if (!els.playerMute) return;
    const muted = audio.muted || audio.volume === 0;
    els.playerMute.classList.toggle("is-muted", muted);
    els.playerMute.setAttribute("aria-label", t(muted ? "player.unmute" : "player.mute"));
    els.playerMute.setAttribute("aria-pressed", String(audio.muted));
  }

  function updatePlayerLanguage() {
    const work = currentWork();
    if (els.player) els.player.setAttribute("aria-label", t("player.label"));
    if (!work) return;
    if (els.playerTitle) els.playerTitle.textContent = loc(work.title);
    if (els.playerThumb) els.playerThumb.innerHTML = artThumb(work);
    if (els.playerTrack) els.playerTrack.setAttribute("aria-label", t("player.locate"));
    if (els.playerQueue) updateQueueLabel();
    syncPlayerPlayButton();
    syncMuteButton();
    updateMediaSessionMetadata(work);
  }

  function loadAudio(work) {
    if (!work) return;
    state.currentId = work.id;
    let index = state.queue.indexOf(work.id);
    if (index === -1) {
      const visible = visibleAudioWorks();
      if (visible.some((item) => item.id === work.id)) {
        state.queue = visible.map((item) => item.id);
        index = state.queue.indexOf(work.id);
      } else {
        state.queue = [work.id];
        index = 0;
      }
    }
    state.queueIndex = index;
    showPlayer();
    updatePlayerUI(work);
    audio.preload = "auto";
    audio.src = work.src;
    audio.load();
    try { audio.currentTime = 0; } catch (error) {}
    updateQueueLabel();
    updateCardStates();
    const played = audio.play();
    if (played && played.catch) {
      played.catch((error) => {
        if (error && error.name === "AbortError") return;
        showToast(t("player.audioError"));
        syncPlayerPlayButton();
        updateCardStates();
      });
    }
  }

  function togglePlayback() {
    if (!state.currentId) return;
    if (audio.paused) {
      showPlayer();
      const played = audio.play();
      if (played && played.catch) {
        played.catch((error) => {
          if (error && error.name === "AbortError") return;
          showToast(t("player.audioError"));
        });
      }
    } else {
      audio.pause();
    }
  }

  function moveTrack(direction, automatic = false) {
    if (!state.queue.length) return;
    let index = state.queue.indexOf(state.currentId);
    if (index === -1) index = 0;
    const length = state.queue.length;
    const nextIndex = (index + direction + length) % length;
    if (automatic && length === 1) {
      audio.pause();
      audio.currentTime = 0;
      updateWaveProgress(0);
      if (els.playerSeek) els.playerSeek.value = "0";
      return;
    }
    let nextWork = workById(state.queue[nextIndex]);
    if (!nextWork) {
      state.queue = state.queue.filter((id) => Boolean(workById(id)));
      if (!state.queue.length) return;
      nextWork = workById(state.queue[0]);
      nextIndex = 0;
    }
    loadAudio(nextWork);
  }

  function previousTrack() {
    if (state.currentId && audio.currentTime > 3) {
      audio.currentTime = 0;
      updateProgressUI();
      return;
    }
    moveTrack(-1, false);
  }

  function closePlayer() {
    const lastId = state.currentId;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    state.currentId = null;
    state.queue = [];
    state.queueIndex = -1;
    if (els.player) {
      els.player.classList.remove("is-open", "is-playing");
      els.player.hidden = true;
    }
    if (els.playerWaveBase) els.playerWaveBase.innerHTML = "";
    if (els.playerWavePlayed) els.playerWavePlayed.innerHTML = "";
    if (els.playerTitle) els.playerTitle.textContent = "—";
    document.body.classList.remove("has-player");
    updateWaveProgress(0);
    updateCardStates();
    if ("mediaSession" in navigator) {
      try { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = "none"; } catch (error) {}
    }
    if (lastId) {
      const cardButton = $(`.work-card[data-id="${window.CSS && CSS.escape ? CSS.escape(lastId) : lastId}"] .work-card__hit`, els.worksGrid);
      if (cardButton) cardButton.focus({ preventScroll: true });
    }
  }

  function locateCurrentCard() {
    if (!state.currentId) return;
    const scrollToCurrent = () => {
      const card = $(`.work-card[data-id="${window.CSS && CSS.escape ? CSS.escape(state.currentId) : state.currentId}"]`, els.worksGrid);
      if (!card) return false;
      card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      const button = $(".work-card__hit", card);
      if (button) button.focus({ preventScroll: true });
      return true;
    };
    if (scrollToCurrent()) return;
    state.category = "all";
    state.query = "";
    if (els.worksSearch) els.worksSearch.value = "";
    syncFilterButtons();
    renderWorks();
    window.requestAnimationFrame(scrollToCurrent);
  }

  function currentDuration() {
    const work = currentWork();
    if (work && Number.isFinite(Number(work.duration))) return Number(work.duration);
    return Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
  }

  function getPlaybackRatio() {
    const duration = currentDuration();
    return duration > 0 ? Math.min(1, audio.currentTime / duration) : 0;
  }

  function updateProgressUI() {
    const duration = currentDuration();
    const ratio = duration > 0 ? Math.min(1, audio.currentTime / duration) : 0;
    updateWaveProgress(ratio);
    if (els.playerCurrent) els.playerCurrent.textContent = formatDuration(audio.currentTime);
    if (els.playerTotal) els.playerTotal.textContent = formatDuration(duration);
    if (els.playerSeek && !state.seeking) {
      if (Number(els.playerSeek.max) !== Number(duration)) els.playerSeek.max = String(duration);
      els.playerSeek.value = String(Math.min(duration, audio.currentTime));
    }
  }

  function startRafLoop() {
    if (rafId !== null) return;
    const tick = () => {
      updateProgressUI();
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
  }

  function stopRafLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function setupAudio() {
    audio.addEventListener("play", () => {
      syncPlayerPlayButton();
      updateCardStates();
      startRafLoop();
      if ("mediaSession" in navigator) {
        try { navigator.mediaSession.playbackState = "playing"; } catch (error) {}
      }
    });
    audio.addEventListener("pause", () => {
      syncPlayerPlayButton();
      updateCardStates();
      stopRafLoop();
      updateProgressUI();
      if ("mediaSession" in navigator) {
        try { navigator.mediaSession.playbackState = audio.currentTime > 0 ? "paused" : "none"; } catch (error) {}
      }
    });
    audio.addEventListener("timeupdate", () => { if (!state.seeking) updateProgressUI(); });
    audio.addEventListener("loadedmetadata", () => {
      if (els.playerTotal && Number.isFinite(audio.duration)) {
        els.playerTotal.textContent = formatDuration(audio.duration);
      }
    });
    audio.addEventListener("ended", () => {
      if (state.queue.length > 1) moveTrack(1, true);
      else {
        audio.currentTime = 0;
        updateProgressUI();
        updateWaveProgress(0);
      }
    });
    audio.addEventListener("error", () => {
      if (state.currentId) showToast(t("player.audioError"));
    });

    if (els.playerPlay) els.playerPlay.addEventListener("click", togglePlayback);
    if (els.playerPrev) els.playerPrev.addEventListener("click", previousTrack);
    if (els.playerNext) els.playerNext.addEventListener("click", () => moveTrack(1, false));
    if (els.playerClose) els.playerClose.addEventListener("click", closePlayer);
    if (els.playerTrack) els.playerTrack.addEventListener("click", locateCurrentCard);
    if (els.playerMute) els.playerMute.addEventListener("click", () => {
      audio.muted = !audio.muted;
      syncMuteButton();
    });
    if (els.playerVolume) els.playerVolume.addEventListener("input", (event) => {
      const value = Math.max(0, Math.min(1, Number(event.target.value)));
      audio.volume = value;
      if (value > 0) audio.muted = false;
      syncMuteButton();
    });
    if (els.playerSeek) {
      els.playerSeek.addEventListener("input", () => {
        state.seeking = true;
        const value = Number(els.playerSeek.value) || 0;
        if (els.playerCurrent) els.playerCurrent.textContent = formatDuration(value);
        updateWaveProgress(currentDuration() > 0 ? value / currentDuration() : 0);
      });
      els.playerSeek.addEventListener("change", () => {
        const value = Number(els.playerSeek.value) || 0;
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          try { audio.currentTime = Math.min(value, audio.duration); } catch (error) {}
        }
        state.seeking = false;
        updateProgressUI();
      });
      els.playerSeek.addEventListener("pointercancel", () => { state.seeking = false; });
    }
  }

  function setupMediaSession() {
    if (!("mediaSession" in navigator)) return;
    const handlers = {
      play: () => togglePlayback(),
      pause: () => audio.pause(),
      previoustrack: previousTrack,
      nexttrack: () => moveTrack(1, false),
      stop: closePlayer,
    };
    Object.keys(handlers).forEach((action) => {
      try { navigator.mediaSession.setActionHandler(action, handlers[action]); } catch (error) {}
    });
  }

  function updateMediaSessionMetadata(work) {
    if (!("mediaSession" in navigator) || !("MediaMetadata" in window) || !work) return;
    try {
      const artwork = SITE.ogImage ? [{ src: new URL(SITE.ogImage, window.location.href).href, sizes: "1200x630", type: "image/jpeg" }] : [];
      navigator.mediaSession.metadata = new MediaMetadata({
        title: loc(work.title),
        artist: "Wang Junwei / MlinzWine",
        album: loc(categoryById(work.category).label),
        artwork,
      });
    } catch (error) {}
  }

  function syncMediaSessionLabels() {
    if (!currentWork() || !("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.setActionHandler("play", () => togglePlayback());
    } catch (error) {}
    updateMediaSessionMetadata(currentWork());
  }

  /* ------------------------------------------------------------------------
     Events
     ------------------------------------------------------------------------ */
  function bindEvents() {
    if (els.wechatChannel) {
      els.wechatChannel.addEventListener("click", () => {
        const wechat = SITE.links && SITE.links.wechat;
        if (!wechat) return;
        const value = String(wechat).trim();
        copyText(value)
          .then(() => showToast(t("contact.wechatCopied", { id: value })))
          .catch(() => showToast(`${t("contact.wechatLabel")} ${value}`));
      });
    }

    if (els.langSwitch) els.langSwitch.addEventListener("click", () => {
      setLanguage(state.lang === "zh" ? "en" : "zh");
    });

    if (els.filterRow) els.filterRow.addEventListener("click", (event) => {
      const button = event.target.closest("[data-filter]");
      if (!button || button.dataset.filter === state.category) return;
      state.category = button.dataset.filter;
      syncFilterButtons();
      renderWorks();
    });

    if (els.worksSearch) els.worksSearch.addEventListener("input", () => {
      state.query = els.worksSearch.value;
      renderWorks();
    });
    if (els.worksSearch) els.worksSearch.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && els.worksSearch.value) {
        event.preventDefault();
        els.worksSearch.value = "";
        state.query = "";
        renderWorks();
        els.worksSearch.focus();
      }
    });
    if (els.searchClear) els.searchClear.addEventListener("click", () => {
      if (els.worksSearch) {
        els.worksSearch.value = "";
        els.worksSearch.focus();
      }
      state.query = "";
      renderWorks();
    });

    if (els.worksGrid) els.worksGrid.addEventListener("click", (event) => {
      const reset = event.target.closest("[data-reset-filters]");
      if (reset) {
        state.category = "all";
        state.query = "";
        if (els.worksSearch) els.worksSearch.value = "";
        syncFilterButtons();
        renderWorks();
        return;
      }
      const hit = event.target.closest(".work-card__hit");
      if (!hit) return;
      const card = hit.closest(".work-card");
      const work = card ? workById(card.dataset.id) : null;
      if (!work) return;
      if (work.kind === "video") {
        openVideo(work);
      } else {
        if (state.currentId === work.id) {
          // Re-sync the playlist with the current selection whenever the same card is pressed.
          const visible = visibleAudioWorks().map((item) => item.id);
          if (!visible.length) {
            state.queue = [work.id];
          } else {
            state.queue = visible;
          }
          state.queueIndex = state.queue.indexOf(work.id);
          updateQueueLabel();
          togglePlayback();
        } else {
          state.queue = visibleAudioWorks().map((item) => item.id);
          const index = state.queue.indexOf(work.id);
          if (index === -1) {
            state.queue.push(work.id);
            state.queueIndex = state.queue.length - 1;
          } else {
            state.queueIndex = index;
          }
          loadAudio(work);
        }
      }
    });

    if (els.playAllButton) els.playAllButton.addEventListener("click", () => {
      const visible = visibleAudioWorks();
      if (!visible.length) return;
      state.queue = visible.map((work) => work.id);
      state.queueIndex = 0;
      loadAudio(visible[0]);
    });

    if (els.heroFeatureBtn) els.heroFeatureBtn.addEventListener("click", () => {
      const work = workById(els.heroFeatureBtn.dataset.workId) || findFeatured();
      if (!work) return;
      if (work.kind === "video") openVideo(work);
      else {
        state.queue = [work.id];
        state.queueIndex = 0;
        loadAudio(work);
      }
    });

    bindJourneyEvents();
    bindAlbumEvents();
    bindDialogEvents();
  }

  function bindJourneyEvents() {
    if (els.journeyTabs) {
      els.journeyTabs.addEventListener("click", (event) => {
        const button = event.target.closest("[data-tab-index]");
        if (!button) return;
        selectJourneyTab(Number(button.dataset.tabIndex), false);
      });
      els.journeyTabs.addEventListener("keydown", (event) => {
        const current = event.target.closest("[data-tab-index]");
        if (!current) return;
        const tabs = $$("[data-tab-index]", els.journeyTabs);
        const index = tabs.indexOf(current);
        let next = null;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") next = index + 1;
        if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = index - 1;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = tabs.length - 1;
        if (next === null) return;
        event.preventDefault();
        selectJourneyTab(next, true);
      });
    }
  }

  function bindAlbumEvents() {
    if (els.albumsPrev) els.albumsPrev.addEventListener("click", () => scrollAlbums(-1));
    if (els.albumsNext) els.albumsNext.addEventListener("click", () => scrollAlbums(1));
    if (els.albumScroller) {
      let raf = null;
      els.albumScroller.addEventListener("scroll", () => {
        if (raf) return;
        raf = window.requestAnimationFrame(() => { raf = null; updateAlbumArrows(); });
      }, { passive: true });
    }
    window.addEventListener("resize", updateAlbumArrows);
  }

  function bindDialogEvents() {
    if (els.paletteOpen) els.paletteOpen.addEventListener("click", openPaletteDialog);
    if (els.paletteList) els.paletteList.addEventListener("click", (event) => {
      const card = event.target.closest("[data-palette-id]");
      if (card) applyPalette(card.dataset.paletteId);
    });
    if (els.paletteClose) els.paletteClose.addEventListener("click", () => closeDialog(els.paletteDialog));
    if (els.paletteDone) els.paletteDone.addEventListener("click", () => closeDialog(els.paletteDialog));

    if (els.menuOpen) els.menuOpen.addEventListener("click", openMobileMenu);
    if (els.menuClose) els.menuClose.addEventListener("click", () => closeDialog(els.mobileMenu));
    $$("[data-menu-link]", els.mobileMenu).forEach((link) => {
      link.addEventListener("click", (event) => {
        const href = link.getAttribute("href");
        if (!href || href.charAt(0) !== "#") return;
        event.preventDefault();
        closeDialog(els.mobileMenu);
        window.setTimeout(() => {
          const target = href === "#top" ? document.body : document.querySelector(href);
          if (href === "#top") window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
          else if (target) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
          if (history.replaceState) history.replaceState(null, "", href);
        }, 70);
      });
    });

    if (els.videoClose) els.videoClose.addEventListener("click", () => closeDialog(els.videoDialog));

    const cards = photoCards();
    $$(".photo-card__media").forEach((link) => {
      link.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const card = link.closest(".photo-card");
        const index = cards.indexOf(card);
        if (index >= 0) openPhoto(index);
      });
    });
    if (els.photoClose) els.photoClose.addEventListener("click", () => closeDialog(els.photoDialog));
    if (els.photoPrev) els.photoPrev.addEventListener("click", () => stepPhoto(-1));
    if (els.photoNext) els.photoNext.addEventListener("click", () => stepPhoto(1));
    if (els.photoDialog) {
      let touchStartX = 0;
      let touchStartY = 0;
      els.photoDialog.addEventListener("touchstart", (event) => {
        if (event.touches.length !== 1) return;
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
      }, { passive: true });
      els.photoDialog.addEventListener("touchend", (event) => {
        if (!event.changedTouches.length) return;
        const dx = event.changedTouches[0].clientX - touchStartX;
        const dy = event.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) stepPhoto(dx < 0 ? 1 : -1);
      }, { passive: true });
    }

    document.addEventListener("keydown", (event) => {
      if (!els.photoDialog || !els.photoDialog.open) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepPhoto(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepPhoto(1);
      }
    });

    [els.videoDialog, els.paletteDialog, els.mobileMenu, els.photoDialog].forEach((dialog) => {
      if (!dialog) return;
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) closeDialog(dialog);
      });
      dialog.addEventListener("close", () => {
        setDialogOpen(null);
        if (dialog === els.videoDialog) resetVideoDialog();
        if (dialog === els.mobileMenu && els.menuOpen) {
          els.menuOpen.setAttribute("aria-expanded", "false");
          els.menuOpen.focus({ preventScroll: true });
        }
      });
    });
  }

  function openMobileMenu() {
    if (!els.mobileMenu) return;
    if (!els.mobileMenu.open) {
      els.mobileMenu.showModal();
      if (els.menuOpen) els.menuOpen.setAttribute("aria-expanded", "true");
      setDialogOpen(els.mobileMenu);
    }
  }

  function openPaletteDialog() {
    if (!els.paletteDialog) return;
    renderPaletteList();
    if (!els.paletteDialog.open) {
      els.paletteDialog.showModal();
      setDialogOpen(els.paletteDialog);
    }
  }

  function closeDialog(dialog) {
    if (dialog && dialog.open) dialog.close();
  }

  /* ------------------------------------------------------------------------
     Film dialogue
     ------------------------------------------------------------------------ */
  function openVideo(work) {
    if (!work || !els.videoDialog) return;
    if (!audio.paused) audio.pause();
    if (els.videoTitle) els.videoTitle.textContent = loc(work.title);
    if (els.videoMeta) els.videoMeta.textContent = `${loc(categoryById(work.category).label)} · ${work.format}`;
    if (els.videoDesc) els.videoDesc.textContent = loc(work.desc);
    if (els.videoDuration) els.videoDuration.textContent = formatDuration(work.duration);
    if (els.videoPlayer) {
      els.videoPlayer.pause();
      els.videoPlayer.src = work.src;
      els.videoPlayer.poster = work.poster || "";
      els.videoPlayer.setAttribute("aria-label", loc(work.title));
      els.videoPlayer.load();
    }
    if (!els.videoDialog.open) {
      els.videoDialog.showModal();
      setDialogOpen(els.videoDialog);
    }
    if (els.videoPlayer) {
      const played = els.videoPlayer.play();
      if (played && played.catch) played.catch(() => {});
    }
  }

  function resetVideoDialog() {
    if (!els.videoPlayer) return;
    els.videoPlayer.pause();
    els.videoPlayer.removeAttribute("src");
    els.videoPlayer.removeAttribute("poster");
    els.videoPlayer.removeAttribute("aria-label");
    els.videoPlayer.load();
    setDialogOpen(null);
  }

  /* ------------------------------------------------------------------------
     Photo album lightbox
     ------------------------------------------------------------------------ */
  function photoCards() {
    return $$(".photo-card");
  }

  function setPhoto(index) {
    const cards = photoCards();
    if (!cards.length) return;
    photoIndex = (index + cards.length) % cards.length;
    const card = cards[photoIndex];
    const link = card.querySelector(".photo-card__media");
    const image = card.querySelector("img");
    const title = card.querySelector(".photo-card__title");
    if (els.photoDialogImage && link) {
      els.photoDialogImage.src = link.getAttribute("href") || (image && image.getAttribute("src")) || "";
      els.photoDialogImage.alt = image ? image.getAttribute("alt") : "";
    }
    if (els.photoDialogTitle && title) {
      els.photoDialogTitle.textContent = title.textContent.trim();
    }
    if (els.photoDialogCount) {
      els.photoDialogCount.textContent = `${pad(photoIndex + 1)} / ${pad(cards.length)}`;
    }
  }

  function openPhoto(index) {
    if (!els.photoDialog) return;
    setPhoto(index);
    if (!els.photoDialog.open) {
      els.photoDialog.showModal();
      setDialogOpen(els.photoDialog);
    }
  }

  function stepPhoto(direction) {
    if (!els.photoDialog || !els.photoDialog.open) return;
    setPhoto(photoIndex + direction);
  }

  /* ------------------------------------------------------------------------
     Header, navigation, reveal, loader
     ------------------------------------------------------------------------ */
  function activeSectionId() {
    const sections = ["works", "about", "journey", "discography", "contact"].map((id) => document.getElementById(id)).filter(Boolean);
    if (!sections.length) return null;
    const offset = window.scrollY + (els.siteHeader ? els.siteHeader.offsetHeight : 70) + 150;
    let active = null;
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top + window.scrollY <= offset) active = section.id;
    });
    return active;
  }

  function updateActiveNav() {
    const active = activeSectionId();
    $$("[data-nav]").forEach((link) => {
      const isActive = link.dataset.nav === active;
      link.classList.toggle("is-active", isActive);
      if (isActive) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function setupHeaderScroll() {
    let ticking = false;
    const update = () => {
      ticking = false;
      if (els.siteHeader) els.siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
      updateActiveNav();
    };
    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  function setupReveal() {
    const items = $$("[data-reveal]");
    if (!items.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -7% 0px", threshold: 0.12 });
    items.forEach((item) => observer.observe(item));
  }

  function setupLoader() {
    if (!els.loader || !html.classList.contains("intro")) return;
    const finish = () => {
      try { sessionStorage.setItem("wj-intro", "1"); } catch (error) {}
      els.loader.classList.add("is-leaving");
      window.setTimeout(() => {
        html.classList.remove("intro");
      }, 540);
    };
    window.setTimeout(finish, 1250);
  }

  // Start everything when the document is ready.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
