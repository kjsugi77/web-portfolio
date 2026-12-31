/**
 * app.js
 * 「個人開発・ものづくりアーカイブ」UI描画・モーダル・拡大ビューア・アプリ体験デモ
 */
(function () {
  "use strict";

  var DATA = window.PORTFOLIO_DATA;
  var Storage = window.SafeStorage;
  var Rotator = window.UnseenRotator;

  if (!DATA || !Storage || !Rotator) {
    return;
  }

  var PHOTO_STORAGE_KEY = "web_portfolio_seen_photos_v1";
  var APP_STORAGE_KEY = "web_portfolio_seen_apps_v1";
  var CRAFT_STORAGE_KEY = "web_portfolio_seen_crafts_v1";

  var state = {
    featuredPhoto: null,
    featuredPhotoMeta: null,
    featuredApp: null,
    featuredCraft: null,
    activePhotoIndex: 0,
    activeAppIndex: 0,
    activeCraftIndex: 0,
    activeAppTab: "demo",
    secretCategory: "すべて",
    secretSort: "desc",
    secretExpandAll: false,
    lastFocusedEl: null,
    openModalId: null,
    // Lightbox zoom/pan
    zoom: 1,
    panX: 0,
    panY: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragOriginX: 0,
    dragOriginY: 0,
    lastTapTime: 0,
    pinchStartDist: 0,
    pinchStartZoom: 1,
    // Interactive demo state
    demo: {
      speedMode: "標準",
      lastCommand: "待機中",
      distanceCm: 48,
      heading: 0,
      partCount: 4,
      partLabel: "M3スペーサー",
      checklist: [
        { label: "三脚・レリーズ", checked: true },
        { label: "広角レンズ", checked: true },
        { label: "予備バッテリー", checked: false },
        { label: "NDフィルター", checked: false }
      ],
      gatepass: {
        subTab: "scan",
        dialect: "関西弁",
        destination: "第2工場",
        ttsEnabled: false,
        workers: [
          { id: "yamada", name: "山田 太郎", company: "サンプル工業", out: false, time: "" },
          { id: "sato", name: "佐藤 花子", company: "テスト製作所", out: false, time: "" }
        ],
        speechText: "社員QRボタンを押すと持出・返却を疑似体験できます。",
        tapeWidth: 24,
        ecoMode: true,
        cutMode: "エコ",
        copies: 1,
        printStatus: "待機中"
      }
    }
  };

  function el(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getExternalIconSvg() {
    return (
      '<svg class="icon-inline" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">' +
      '<path d="M6.5 3.5H3.75A1.25 1.25 0 0 0 2.5 4.75v7.5a1.25 1.25 0 0 0 1.25 1.25h7.5a1.25 1.25 0 0 0 1.25-1.25V9.5M9.5 2.5h4v4M13.25 2.75 7.5 8.5" ' +
      'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>"
    );
  }

  /* ----------------------------------------
     Render: Header / Footer / Works / Profile
     ---------------------------------------- */
  function renderSiteChrome() {
    var site = DATA.site;
    document.title = site.title;
    el("site-title").textContent = site.title;
    el("site-theme-phrase").textContent = site.themePhrase;
    el("site-subtitle").innerHTML = escapeHtml(site.subtitle).replace(/\n/g, "<br>");

    var heroImg = el("site-hero-img");
    if (heroImg && site.heroImage) {
      heroImg.src = site.heroImage;
      heroImg.alt = site.heroImageAlt || site.title;
    }

    var ghLink = el("footer-github-link");
    if (ghLink) {
      ghLink.href = site.githubUrl;
    }
    var repoLink = el("footer-repo-link");
    if (repoLink) {
      repoLink.href = site.repoUrl;
    }
    var footNote = el("footer-sample-note");
    if (footNote) {
      footNote.textContent = site.footerNote || "";
    }
    var copyEl = el("footer-copyright");
    if (copyEl) {
      copyEl.textContent = "© " + new Date().getFullYear() + " " + site.copyrightName;
    }
  }

  function renderFeaturedWorks() {
    var tbody = el("works-table-body");
    if (!tbody) return;

    tbody.innerHTML = DATA.featuredWorks
      .map(function (work, idx) {
        var tagsHtml = (work.tags || [])
          .map(function (tag) {
            return '<span class="tag-chip">' + escapeHtml(tag) + "</span>";
          })
          .join("");

        var migrationHtml = work.migrationNote
          ? '<span class="migration-note">' + escapeHtml(work.migrationNote) + "</span>"
          : "";

        return (
          '<tr class="work-row">' +
          '<td class="work-cell-num" data-label="No.">' +
          '<span class="work-index">' +
          String(idx + 1).padStart(2, "0") +
          "</span>" +
          "</td>" +
          '<td class="work-cell-gif" data-label="作品イメージ(GIFアニメ)">' +
          '<button type="button" class="gif-button" data-work-index="' +
          idx +
          '" aria-label="' +
          escapeHtml(work.title) +
          ' のGIFアニメを拡大表示">' +
          '<img src="' +
          escapeHtml(work.gif) +
          '" alt="' +
          escapeHtml(work.gifAlt || work.title) +
          '" class="work-gif" width="240" height="150" loading="eager">' +
          '<span class="gif-badge">GIF</span>' +
          '<span class="gif-zoom-hint" aria-hidden="true">拡大</span>' +
          "</button>" +
          "</td>" +
          '<td class="work-cell-info" data-label="作品概要">' +
          '<div class="work-title-line">' +
          '<h3 class="work-title">' +
          escapeHtml(work.title) +
          "</h3>" +
          "</div>" +
          '<p class="work-summary">' +
          escapeHtml(work.summary) +
          "</p>" +
          '<div class="work-tags">' +
          tagsHtml +
          "</div>" +
          "</td>" +
          '<td class="work-cell-link" data-label="記事">' +
          '<div class="work-link-stack">' +
          '<a class="btn btn-primary btn-external" href="' +
          escapeHtml(work.url) +
          '" target="_blank" rel="noopener noreferrer">' +
          escapeHtml(work.platform) +
          "を見る " +
          getExternalIconSvg() +
          "</a>" +
          migrationHtml +
          "</div>" +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    var gifButtons = tbody.querySelectorAll(".gif-button");
    gifButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = parseInt(btn.getAttribute("data-work-index"), 10);
        openWorkModal(idx, btn);
      });
    });
  }

  function renderFeaturedAppCard() {
    var container = el("featured-app-body");
    if (!container) return;

    var realApps = DATA.apps.filter(function (a) {
      return !a.isSample;
    });
    var pool = realApps.length > 0 ? realApps : DATA.apps;
    var picked = Rotator.pickNext(pool, APP_STORAGE_KEY, Storage);
    state.featuredApp = picked.item;
    var appIndex = DATA.apps.findIndex(function (a) {
      return a.id === picked.item.id;
    });
    state.activeAppIndex = appIndex >= 0 ? appIndex : 0;

    var app = picked.item;
    if (!app) {
      container.innerHTML = '<p class="muted-text">掲載するアプリを準備中です。</p>';
      return;
    }

    container.innerHTML =
      '<div class="companion-app-top">' +
      '<div class="app-icon" style="background-color:' +
      escapeHtml(app.accentColor || "#1d4ed8") +
      ';" aria-hidden="true">' +
      escapeHtml(app.badgeText || "APP") +
      "</div>" +
      '<div class="companion-app-meta">' +
      '<div class="companion-pill-row">' +
      '<span class="platform-pill">' +
      escapeHtml(app.platform) +
      "</span>" +
      '<span class="counter-pill">' +
      picked.seenCount +
      " / " +
      DATA.apps.length +
      "</span>" +
      "</div>" +
      '<h3 class="companion-item-title">' +
      escapeHtml(app.name) +
      "</h3>" +
      "</div>" +
      "</div>" +
      '<p class="companion-item-desc">' +
      escapeHtml(app.tagline) +
      "</p>" +
      '<div class="companion-actions">' +
      '<button type="button" class="btn btn-ghost" id="btn-open-all-apps">他のアプリ</button>' +
      '<button type="button" class="btn btn-primary" id="btn-open-featured-app">デモ・詳細</button>' +
      "</div>";

    el("btn-open-featured-app").addEventListener("click", function (ev) {
      openAppModal(state.activeAppIndex, ev.currentTarget);
    });
    el("btn-open-all-apps").addEventListener("click", function (ev) {
      openAppModal(state.activeAppIndex, ev.currentTarget);
    });
  }

  function renderFeaturedPhotoCard() {
    var container = el("featured-photo-body");
    if (!container) return;

    var picked = Rotator.pickNext(DATA.photos, PHOTO_STORAGE_KEY, Storage);
    state.featuredPhoto = picked.item;
    state.featuredPhotoMeta = picked;

    var photoIndex = DATA.photos.findIndex(function (p) {
      return p.id === picked.item.id;
    });
    state.activePhotoIndex = photoIndex >= 0 ? photoIndex : 0;

    var photo = picked.item;
    if (!photo) {
      container.innerHTML = '<p class="muted-text">掲載する写真を準備中です。</p>';
      return;
    }

    container.innerHTML =
      '<button type="button" class="photo-thumb-button" id="btn-open-photo-lightbox" aria-label="' +
      escapeHtml(photo.title) +
      ' を拡大表示">' +
      '<img src="' +
      escapeHtml(photo.src) +
      '" alt="' +
      escapeHtml(photo.title) +
      '" class="photo-thumb-img" width="1280" height="853">' +
      '<span class="photo-expand-badge" aria-hidden="true">クリックして拡大</span>' +
      "</button>" +
      '<div class="photo-card-caption">' +
      '<div class="photo-caption-text">' +
      '<h3 class="companion-item-title">' +
      escapeHtml(photo.title) +
      "</h3>" +
      '<p class="photo-location">' +
      escapeHtml(photo.location) +
      "</p>" +
      "</div>" +
      '<span class="counter-pill" title="閲覧済み枚数">' +
      picked.seenCount +
      " / " +
      picked.totalCount +
      "</span>" +
      "</div>";

    el("btn-open-photo-lightbox").addEventListener("click", function (ev) {
      openPhotoModal(state.activePhotoIndex, ev.currentTarget);
    });
  }

  function renderFeaturedCraftCard() {
    var container = el("featured-craft-body");
    if (!container) return;

    var crafts = DATA.crafts || [];
    if (crafts.length === 0) {
      container.innerHTML = '<p class="muted-text">掲載する小作品を準備中です。</p>';
      return;
    }

    var realCrafts = crafts.filter(function (c) {
      return !c.isSample;
    });
    var pool = realCrafts.length > 0 ? realCrafts : crafts;
    var picked = Rotator.pickNext(pool, CRAFT_STORAGE_KEY, Storage);
    state.featuredCraft = picked.item;
    var craftIndex = crafts.findIndex(function (c) {
      return c.id === picked.item.id;
    });
    state.activeCraftIndex = craftIndex >= 0 ? craftIndex : 0;

    var craft = picked.item;
    container.innerHTML =
      '<button type="button" class="photo-thumb-button" id="btn-open-craft-img" aria-label="' +
      escapeHtml(craft.title) +
      ' の詳細を表示">' +
      '<img src="' +
      escapeHtml(craft.image) +
      '" alt="' +
      escapeHtml(craft.title) +
      '" class="photo-thumb-img" width="1200" height="800">' +
      '<span class="photo-expand-badge" aria-hidden="true">詳細を見る</span>' +
      "</button>" +
      '<div class="photo-card-caption">' +
      '<div class="photo-caption-text">' +
      '<h3 class="companion-item-title">' +
      escapeHtml(craft.title) +
      "</h3>" +
      '<p class="photo-location">' +
      escapeHtml(craft.category) +
      "</p>" +
      "</div>" +
      '<button type="button" class="btn btn-ghost craft-list-btn" id="btn-open-all-crafts">一覧</button>' +
      "</div>";

    el("btn-open-craft-img").addEventListener("click", function (ev) {
      openCraftModal(state.activeCraftIndex, ev.currentTarget);
    });
    el("btn-open-all-crafts").addEventListener("click", function (ev) {
      openCraftModal(state.activeCraftIndex, ev.currentTarget);
    });
  }

  function renderCraftModalBody() {
    var crafts = DATA.crafts || [];
    var craft = crafts[state.activeCraftIndex];
    if (!craft) return;

    var switcher = el("craft-modal-switcher");
    switcher.innerHTML = crafts
      .map(function (item, idx) {
        var shortLabel = item.title
          .replace("（追加予定枠）", "")
          .replace(" × ワイヤレスLED・ミニチュアベンチ", "");
        return (
          '<button type="button" class="switcher-chip' +
          (idx === state.activeCraftIndex ? " is-active" : "") +
          '" data-craft-index="' +
          idx +
          '">' +
          escapeHtml(shortLabel) +
          "</button>"
        );
      })
      .join("");

    switcher.querySelectorAll("[data-craft-index]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeCraftIndex = parseInt(btn.getAttribute("data-craft-index"), 10);
        renderCraftModalBody();
      });
    });

    el("craft-modal-title").textContent = craft.title;
    el("craft-modal-category").textContent = craft.category;
    var img = el("craft-modal-img");
    img.src = craft.image;
    img.alt = craft.title;
    el("craft-modal-desc").textContent = craft.description;
    el("craft-modal-tags").innerHTML = (craft.tags || [])
      .map(function (t) {
        return '<span class="tag-chip">' + escapeHtml(t) + "</span>";
      })
      .join("");

    var noteEl = el("craft-modal-note");
    if (craft.imageNote) {
      noteEl.textContent = craft.imageNote;
      noteEl.hidden = false;
    } else {
      noteEl.hidden = true;
    }
  }

  function openCraftModal(index, triggerEl) {
    var crafts = DATA.crafts || [];
    state.activeCraftIndex = index >= 0 && index < crafts.length ? index : 0;
    renderCraftModalBody();
    openModal("craft-modal", triggerEl);
  }

  function renderMemoBlocksHtml(item) {
    if (Array.isArray(item.blocks) && item.blocks.length > 0) {
      return item.blocks
        .map(function (blk) {
          if (blk.type === "h") {
            return '<h4 class="memo-subhead">' + escapeHtml(blk.text) + "</h4>";
          }
          if (blk.type === "ul" && Array.isArray(blk.items)) {
            var lis = blk.items
              .map(function (txt) {
                return (
                  '<li class="hanging-item">' +
                  '<span class="hanging-bullet" aria-hidden="true">・</span>' +
                  '<span class="hanging-body">' +
                  escapeHtml(txt) +
                  "</span>" +
                  "</li>"
                );
              })
              .join("");
            return '<ul class="hanging-list">' + lis + "</ul>";
          }
          return '<p class="memo-para">' + escapeHtml(blk.text) + "</p>";
        })
        .join("");
    }
    return '<p class="memo-para">' + escapeHtml(item.body || "") + "</p>";
  }

  function renderSecretModal() {
    var introEl = el("secret-modal-intro");
    if (introEl) {
      introEl.textContent = DATA.secretMemoIntro || "";
    }
    var sinceEl = el("secret-modal-since");
    if (sinceEl) {
      sinceEl.textContent = DATA.secretMemoSince || "";
      sinceEl.hidden = !DATA.secretMemoSince;
    }

    var allItems = DATA.secretComments || [];
    var categories = ["すべて"];
    allItems.forEach(function (it) {
      if (it.category && categories.indexOf(it.category) === -1) {
        categories.push(it.category);
      }
    });

    var toolbarEl = el("secret-modal-toolbar");
    if (toolbarEl) {
      var filterHtml = categories
        .map(function (cat) {
          return (
            '<button type="button" class="memo-chip' +
            (state.secretCategory === cat ? " is-active" : "") +
            '" data-memo-cat="' +
            escapeHtml(cat) +
            '">' +
            escapeHtml(cat) +
            "</button>"
          );
        })
        .join("");

      toolbarEl.innerHTML =
        '<div class="memo-filters" role="group" aria-label="カテゴリ絞り込み">' +
        filterHtml +
        "</div>" +
        '<div class="memo-controls">' +
        '<button type="button" class="memo-chip" id="btn-memo-sort">' +
        (state.secretSort === "desc" ? "新しい順 ↓" : "古い順 ↑") +
        "</button>" +
        '<button type="button" class="memo-chip" id="btn-memo-expand">' +
        (state.secretExpandAll ? "すべて閉じる" : "すべて開く") +
        "</button>" +
        "</div>";

      toolbarEl.querySelectorAll("[data-memo-cat]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.secretCategory = btn.getAttribute("data-memo-cat");
          renderSecretModal();
        });
      });
      var sortBtn = el("btn-memo-sort");
      if (sortBtn) {
        sortBtn.addEventListener("click", function () {
          state.secretSort = state.secretSort === "desc" ? "asc" : "desc";
          renderSecretModal();
        });
      }
      var expandBtn = el("btn-memo-expand");
      if (expandBtn) {
        expandBtn.addEventListener("click", function () {
          state.secretExpandAll = !state.secretExpandAll;
          renderSecretModal();
        });
      }
    }

    var filtered = allItems
      .filter(function (it) {
        return state.secretCategory === "すべて" || it.category === state.secretCategory;
      })
      .slice()
      .sort(function (a, b) {
        var da = String(a.sortDate || a.date || "");
        var db = String(b.sortDate || b.date || "");
        return state.secretSort === "desc" ? db.localeCompare(da) : da.localeCompare(db);
      });

    var listEl = el("secret-modal-list");
    if (listEl) {
      if (filtered.length === 0) {
        listEl.innerHTML = '<p class="muted-text">該当する備忘録はありません。</p>';
      } else {
        listEl.innerHTML = filtered
          .map(function (item) {
            var openAttr = state.secretExpandAll ? " open" : "";
            var catBadge = item.category
              ? '<span class="memo-cat-pill">' + escapeHtml(item.category) + "</span>"
              : "";
            var previewHtml = item.summary
              ? '<div class="memo-preview">' + escapeHtml(item.summary) + "</div>"
              : "";
            return (
              '<details class="memo-item"' +
              openAttr +
              ">" +
              '<summary class="memo-summary">' +
              '<div class="memo-summary-top">' +
              '<span class="memo-summary-title-wrap">' +
              '<span class="memo-chevron" aria-hidden="true">▸</span>' +
              '<span class="memo-item-title">' +
              escapeHtml(item.title) +
              "</span>" +
              "</span>" +
              '<span class="memo-summary-meta">' +
              catBadge +
              '<span class="memo-date">' +
              escapeHtml(item.date || "") +
              "</span>" +
              "</span>" +
              "</div>" +
              previewHtml +
              "</summary>" +
              '<div class="memo-content">' +
              renderMemoBlocksHtml(item) +
              "</div>" +
              "</details>"
            );
          })
          .join("");
      }
    }
  }

  function openSecretModal(triggerEl) {
    renderSecretModal();
    openModal("secret-modal", triggerEl);
  }

  function renderProfile() {
    var profile = DATA.profile;
    var themeEl = el("profile-theme");
    if (themeEl) {
      themeEl.textContent = profile.theme;
    }

    var hobbiesEl = el("profile-hobbies");
    if (hobbiesEl) {
      hobbiesEl.innerHTML = profile.hobbies
        .map(function (h) {
          return (
            '<li class="hanging-item">' +
            '<span class="hanging-bullet" aria-hidden="true">・</span>' +
            '<span class="hanging-body"><strong>' +
            escapeHtml(h.label) +
            "</strong>：" +
            escapeHtml(h.description) +
            "</span>" +
            "</li>"
          );
        })
        .join("");
    }

    var qualsEl = el("profile-qualifications");
    if (qualsEl) {
      qualsEl.innerHTML = profile.qualifications
        .map(function (q) {
          return (
            "<tr>" +
            '<th scope="row" class="qual-name">' +
            escapeHtml(q.name) +
            "</th>" +
            '<td class="qual-date">' +
            escapeHtml(q.date) +
            "</td>" +
            "</tr>"
          );
        })
        .join("");
    }
  }

  /* ----------------------------------------
     Modal Infrastructure (no scroll loss)
     ---------------------------------------- */
  function openModal(modalId, triggerEl) {
    if (state.openModalId && state.openModalId !== modalId) {
      closeActiveModal(false);
    }
    state.lastFocusedEl = triggerEl || document.activeElement;
    state.openModalId = modalId;
    var modal = el(modalId);
    if (!modal) return;
    modal.hidden = false;
    document.body.classList.add("modal-open");

    var closeBtn = modal.querySelector(".modal-close-bottom");
    if (closeBtn) {
      setTimeout(function () {
        try {
          closeBtn.focus({ preventScroll: true });
        } catch (_err) {
          closeBtn.focus();
        }
      }, 20);
    }
  }

  function closeActiveModal(restoreFocus) {
    if (!state.openModalId) return;
    var modal = el(state.openModalId);
    if (modal) {
      modal.hidden = true;
      var videos = modal.querySelectorAll("video");
      videos.forEach(function (v) {
        try {
          v.pause();
        } catch (_err) {
          // ignore
        }
      });
    }
    state.openModalId = null;
    document.body.classList.remove("modal-open");

    if (restoreFocus !== false && state.lastFocusedEl) {
      try {
        state.lastFocusedEl.focus({ preventScroll: true });
      } catch (_err) {
        // ignore
      }
      state.lastFocusedEl = null;
    }
  }

  function wireModalDismiss(modalId) {
    var modal = el(modalId);
    if (!modal) return;
    modal.addEventListener("click", function (ev) {
      if (ev.target === modal || ev.target.hasAttribute("data-close-modal")) {
        closeActiveModal(true);
      }
    });
  }

  /* ----------------------------------------
     Work GIF Preview Modal
     ---------------------------------------- */
  function openWorkModal(index, triggerEl) {
    var work = DATA.featuredWorks[index];
    if (!work) return;
    var modal = el("work-modal");
    if (modal) {
      modal.setAttribute("aria-label", work.title + " GIF拡大表示");
    }
    var img = el("work-modal-gif");
    img.src = work.gif;
    img.alt = work.gifAlt || work.title;
    openModal("work-modal", triggerEl);
  }

  /* ----------------------------------------
     Photo Lightbox Modal (Zoom + Pan + Loop)
     ---------------------------------------- */
  function clampPan() {
    var stage = el("lightbox-stage");
    var img = el("lightbox-image");
    if (!stage || !img) return;
    if (state.zoom <= 1) {
      state.panX = 0;
      state.panY = 0;
      return;
    }
    var maxX = ((state.zoom - 1) * stage.clientWidth) / 2;
    var maxY = ((state.zoom - 1) * stage.clientHeight) / 2;
    if (state.panX > maxX) state.panX = maxX;
    if (state.panX < -maxX) state.panX = -maxX;
    if (state.panY > maxY) state.panY = maxY;
    if (state.panY < -maxY) state.panY = -maxY;
  }

  function applyPhotoTransform() {
    var img = el("lightbox-image");
    var level = el("lightbox-zoom-level");
    if (!img) return;
    clampPan();
    img.style.transform =
      "translate(" +
      state.panX.toFixed(1) +
      "px, " +
      state.panY.toFixed(1) +
      "px) scale(" +
      state.zoom.toFixed(2) +
      ")";
    img.classList.toggle("is-zoomed", state.zoom > 1.02);
    if (level) {
      level.textContent = Math.round(state.zoom * 100) + "%";
    }
  }

  function setPhotoZoom(nextZoom) {
    var clamped = Math.max(1, Math.min(3.5, nextZoom));
    state.zoom = clamped;
    applyPhotoTransform();
  }

  function resetPhotoZoom() {
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
    applyPhotoTransform();
  }

  function renderLightboxPhoto(index) {
    var total = DATA.photos.length;
    if (total === 0) return;
    var normalized = ((index % total) + total) % total;
    state.activePhotoIndex = normalized;

    var photo = DATA.photos[normalized];
    var img = el("lightbox-image");
    img.src = photo.src;
    img.alt = photo.title;
    resetPhotoZoom();

    el("photo-modal-title").textContent = photo.title;
    el("lightbox-location").textContent =
      photo.location + (photo.capturedNote ? " / " + photo.capturedNote : "");
    el("lightbox-comment").textContent = photo.comment || "";
    el("lightbox-counter").textContent = normalized + 1 + " / " + total;

    // 閲覧済みとして記録し、次回トップ訪問時に未閲覧写真が優先されるようにする
    var meta = Rotator.markSeen(photo.id, DATA.photos, PHOTO_STORAGE_KEY, Storage);
    var topCounter = document.querySelector("#featured-photo-body .counter-pill");
    if (topCounter) {
      topCounter.textContent = meta.seenCount + " / " + meta.totalCount;
    }

    // サムネイルアクティブ状態更新
    var thumbs = el("lightbox-thumbs").querySelectorAll(".lightbox-thumb");
    thumbs.forEach(function (btn, idx) {
      btn.classList.toggle("is-active", idx === normalized);
      btn.setAttribute("aria-current", idx === normalized ? "true" : "false");
    });
  }

  function buildLightboxThumbs() {
    var container = el("lightbox-thumbs");
    if (!container) return;
    container.innerHTML = DATA.photos
      .map(function (photo, idx) {
        return (
          '<button type="button" class="lightbox-thumb" data-photo-index="' +
          idx +
          '" aria-label="' +
          escapeHtml(photo.title) +
          ' を表示">' +
          '<img src="' +
          escapeHtml(photo.src) +
          '" alt="" loading="lazy">' +
          "</button>"
        );
      })
      .join("");

    container.querySelectorAll(".lightbox-thumb").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = parseInt(btn.getAttribute("data-photo-index"), 10);
        renderLightboxPhoto(idx);
      });
    });
  }

  function openPhotoModal(index, triggerEl) {
    buildLightboxThumbs();
    renderLightboxPhoto(index);
    openModal("photo-modal", triggerEl);
  }

  function initLightboxInteractions() {
    var stage = el("lightbox-stage");
    if (!stage) return;

    el("btn-photo-prev").addEventListener("click", function () {
      renderLightboxPhoto(state.activePhotoIndex - 1);
    });
    el("btn-photo-next").addEventListener("click", function () {
      renderLightboxPhoto(state.activePhotoIndex + 1);
    });
    el("btn-zoom-out").addEventListener("click", function () {
      setPhotoZoom(state.zoom - 0.5);
    });
    el("btn-zoom-in").addEventListener("click", function () {
      setPhotoZoom(state.zoom + 0.5);
    });
    el("btn-zoom-reset").addEventListener("click", function () {
      resetPhotoZoom();
    });

    // ダブルクリックで拡大/等倍切替
    stage.addEventListener("dblclick", function (ev) {
      ev.preventDefault();
      if (state.zoom > 1.1) {
        resetPhotoZoom();
      } else {
        setPhotoZoom(2.2);
      }
    });

    // ポインタドラッグで移動
    stage.addEventListener("pointerdown", function (ev) {
      if (ev.button !== 0 && ev.pointerType === "mouse") return;
      if (state.zoom <= 1.02) return;
      state.dragging = true;
      state.dragStartX = ev.clientX;
      state.dragStartY = ev.clientY;
      state.dragOriginX = state.panX;
      state.dragOriginY = state.panY;
      if (stage.setPointerCapture) {
        stage.setPointerCapture(ev.pointerId);
      }
    });

    stage.addEventListener("pointermove", function (ev) {
      if (!state.dragging) return;
      state.panX = state.dragOriginX + (ev.clientX - state.dragStartX);
      state.panY = state.dragOriginY + (ev.clientY - state.dragStartY);
      applyPhotoTransform();
    });

    function stopDrag(ev) {
      if (!state.dragging) return;
      state.dragging = false;
      if (stage.releasePointerCapture && ev.pointerId != null) {
        try {
          stage.releasePointerCapture(ev.pointerId);
        } catch (_err) {
          // ignore
        }
      }
    }
    stage.addEventListener("pointerup", stopDrag);
    stage.addEventListener("pointercancel", stopDrag);

    // タッチ操作: ダブルタップ & ピンチズーム
    stage.addEventListener(
      "touchstart",
      function (ev) {
        if (ev.touches.length === 2) {
          var dx = ev.touches[0].clientX - ev.touches[1].clientX;
          var dy = ev.touches[0].clientY - ev.touches[1].clientY;
          state.pinchStartDist = Math.hypot(dx, dy);
          state.pinchStartZoom = state.zoom;
        } else if (ev.touches.length === 1) {
          var now = Date.now();
          if (now - state.lastTapTime < 280) {
            if (state.zoom > 1.1) {
              resetPhotoZoom();
            } else {
              setPhotoZoom(2.2);
            }
          }
          state.lastTapTime = now;
        }
      },
      { passive: true }
    );

    stage.addEventListener(
      "touchmove",
      function (ev) {
        if (ev.touches.length === 2 && state.pinchStartDist > 0) {
          ev.preventDefault();
          var dx = ev.touches[0].clientX - ev.touches[1].clientX;
          var dy = ev.touches[0].clientY - ev.touches[1].clientY;
          var dist = Math.hypot(dx, dy);
          setPhotoZoom(state.pinchStartZoom * (dist / state.pinchStartDist));
        }
      },
      { passive: false }
    );

    stage.addEventListener(
      "touchend",
      function () {
        state.pinchStartDist = 0;
      },
      { passive: true }
    );
  }

  /* ----------------------------------------
     App Showcase & Interactive Demo Modal
     ---------------------------------------- */
  function getDialectGreeting(dialect, surname, dest, isReturn) {
    var table = {
      "標準語": isReturn
        ? surname + "さん、おかえりなさい。お疲れさまでした。"
        : surname + "さん、" + dest + "へいってらっしゃい。",
      "関西弁": isReturn
        ? surname + "さん、おかえりなさい！お疲れさん！"
        : surname + "さん、" + dest + "へいってらっしゃい！気ぃつけてな！",
      "九州弁": isReturn
        ? surname + "さん、おかえり！お疲れさまばい！"
        : surname + "さん、" + dest + "へ気をつけて行ってきんしゃい！",
      "東北弁": isReturn
        ? surname + "さん、おかえりなさい。お疲れさまだべ。"
        : surname + "さん、" + dest + "へ気をつけて行ってけろな。",
      "沖縄弁": isReturn
        ? surname + "さん、めんそーれ！お疲れさまでした。"
        : surname + "さん、" + dest + "へいってらっしゃい！ちばりよー！"
    };
    return table[dialect] || table["標準語"];
  }

  function speakGreetingIfEnabled(text) {
    if (!state.demo.gatepass.ttsEnabled) return;
    try {
      if (typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined") {
        window.speechSynthesis.cancel();
        var utter = new window.SpeechSynthesisUtterance(text);
        utter.lang = "ja-JP";
        window.speechSynthesis.speak(utter);
      }
    } catch (_err) {
      // Ignore speech synthesis errors safely
    }
  }

  function renderQrSvgMarkup() {
    return (
      '<svg class="gp-qr-svg" viewBox="0 0 29 29" width="44" height="44" aria-hidden="true">' +
      '<rect width="29" height="29" fill="#ffffff"/>' +
      '<path d="M2 2h9v9H2zm2 2v5h5V4zm1 1h3v3H5zM18 2h9v9h-9zm2 2v5h5V4zm1 1h3v3h-3zM2 18h9v9H2zm2 2v5h5v-5zm1 1h3v3H5z' +
      'M13 3h2v2h-2zm0 4h3v2h-3zm2 4h2v3h-2zm-3 2h2v2h-2zm5 0h2v2h-2zm3 0h3v2h-3zm2 3h2v3h-2zm-4 1h2v3h-2zm-3 2h2v2h-2zm-2 3h3v2h-3zm5 1h2v2h-2zm3-2h3v2h-3zm1 3h2v2h-2zM2 13h2v2h-2zm4 0h3v2H6zm5 0h2v2h-2z" fill="#0f172a"/>' +
      "</svg>"
    );
  }

  function renderGatePassDemoHtml(app) {
    var gp = state.demo.gatepass;
    var subTabsHtml =
      '<div class="gp-subtabs">' +
      '<button type="button" class="gp-subtab' +
      (gp.subTab === "scan" ? " is-active" : "") +
      '" data-gp-subtab="scan">QR持出/返却</button>' +
      '<button type="button" class="gp-subtab' +
      (gp.subTab === "label" ? " is-active" : "") +
      '" data-gp-subtab="label">ラベル印刷</button>' +
      "</div>";

    var bodyHtml = "";
    if (gp.subTab === "scan") {
      var dialects = ["標準語", "関西弁", "九州弁", "東北弁", "沖縄弁"];
      var dialectChips = dialects
        .map(function (d) {
          return (
            '<button type="button" class="gp-chip' +
            (gp.dialect === d ? " is-active" : "") +
            '" data-gp-dialect="' +
            escapeHtml(d) +
            '">' +
            escapeHtml(d) +
            "</button>"
          );
        })
        .join("");

      var dests = ["第2工場", "管理棟", "検査室"];
      var destChips = dests
        .map(function (d) {
          return (
            '<button type="button" class="gp-chip' +
            (gp.destination === d ? " is-active" : "") +
            '" data-gp-dest="' +
            escapeHtml(d) +
            '">' +
            escapeHtml(d) +
            "</button>"
          );
        })
        .join("");

      var workerBtns = gp.workers
        .map(function (w) {
          return (
            '<button type="button" class="gp-scan-btn' +
            (w.out ? " is-out" : "") +
            '" data-gp-scan="' +
            escapeHtml(w.id) +
            '">' +
            '<span class="gp-scan-name">' +
            escapeHtml(w.name) +
            "</span>" +
            '<span class="gp-scan-action">' +
            (w.out ? "返却スキャン" : "持出スキャン") +
            "</span>" +
            "</button>"
          );
        })
        .join("");

      var activeOut = gp.workers.filter(function (w) {
        return w.out;
      });
      var listHtml =
        activeOut.length === 0
          ? '<div class="gp-empty">現在の持出中はありません</div>'
          : activeOut
              .map(function (w) {
                return (
                  '<div class="gp-entry-row">' +
                  '<span class="gp-entry-name">' +
                  escapeHtml(w.name) +
                  '</span><span class="gp-entry-dest">' +
                  escapeHtml(gp.destination) +
                  " " +
                  escapeHtml(w.time) +
                  "</span></div>"
                );
              })
              .join("");

      bodyHtml =
        '<div class="gp-section-label">行先</div>' +
        '<div class="gp-chip-row">' +
        destChips +
        "</div>" +
        '<div class="gp-section-label">音声方言</div>' +
        '<div class="gp-chip-row">' +
        dialectChips +
        "</div>" +
        '<div class="gp-scan-row">' +
        workerBtns +
        "</div>" +
        '<div class="gp-speech" aria-live="polite">' +
        '<div class="gp-speech-top">' +
        '<span class="gp-speech-tag">' +
        escapeHtml(gp.dialect) +
        " 音声</span>" +
        '<button type="button" class="gp-tts-btn' +
        (gp.ttsEnabled ? " is-active" : "") +
        '" data-gp-tts="toggle">' +
        (gp.ttsEnabled ? "🔊 ON" : "🔇 OFF") +
        "</button>" +
        "</div>" +
        '<div class="gp-speech-text">' +
        escapeHtml(gp.speechText) +
        "</div>" +
        "</div>" +
        '<div class="gp-list">' +
        listHtml +
        "</div>";
    } else {
      var is12mm = gp.tapeWidth === 12;
      var effectiveEco = !is12mm && gp.ecoMode;
      bodyHtml =
        '<div class="gp-label-preview' +
        (effectiveEco ? " is-eco" : "") +
        '">' +
        renderQrSvgMarkup() +
        '<div class="gp-label-text">' +
        '<div class="gp-label-company">サンプル工業</div>' +
        '<div class="gp-label-name">山田 太郎</div>' +
        "</div>" +
        '<span class="gp-label-tape-tag">' +
        gp.tapeWidth +
        "mm" +
        (effectiveEco ? "・90°節約" : "") +
        "</span>" +
        "</div>" +
        '<div class="gp-row">' +
        '<span class="gp-row-label">テープ幅</span>' +
        '<div class="gp-chip-row">' +
        '<button type="button" class="gp-chip' +
        (is12mm ? " is-active" : "") +
        '" data-gp-tape="12">12mm</button>' +
        '<button type="button" class="gp-chip' +
        (!is12mm ? " is-active" : "") +
        '" data-gp-tape="24">24mm</button>' +
        "</div>" +
        "</div>" +
        '<div class="gp-row">' +
        '<span class="gp-row-label">節約モード</span>' +
        (is12mm
          ? '<span class="gp-badge-disabled">12mm無効</span>'
          : '<button type="button" class="gp-chip' +
            (gp.ecoMode ? " is-active" : "") +
            '" data-gp-eco="toggle">' +
            (gp.ecoMode ? "ON" : "OFF") +
            "</button>") +
        "</div>" +
        '<div class="gp-row">' +
        '<span class="gp-row-label">カット</span>' +
        '<div class="gp-chip-row">' +
        '<button type="button" class="gp-chip' +
        (gp.cutMode === "エコ" ? " is-active" : "") +
        '" data-gp-cut="エコ">エコ</button>' +
        '<button type="button" class="gp-chip' +
        (gp.cutMode === "自動カット" ? " is-active" : "") +
        '" data-gp-cut="自動カット">自動カット</button>' +
        "</div>" +
        "</div>" +
        '<div class="gp-row">' +
        '<span class="gp-row-label">枚数</span>' +
        '<div class="gp-copies">' +
        '<button type="button" class="gp-copy-btn" data-gp-copy="-1">−</button>' +
        '<span class="gp-copy-val">' +
        gp.copies +
        "</span>" +
        '<button type="button" class="gp-copy-btn" data-gp-copy="1">＋</button>' +
        "</div>" +
        "</div>" +
        '<button type="button" class="gp-print-btn" data-gp-print="1">印刷テスト</button>';
    }

    return (
      '<div class="phone-frame phone-frame-gp" aria-label="GatePass Manager 操作シミュレーション">' +
      '<div class="phone-notch" aria-hidden="true"></div>' +
      '<div class="phone-screen">' +
      '<div class="phone-appbar" style="background:' +
      escapeHtml(app.accentColor) +
      ';">' +
      '<span>GatePass Manager</span><span class="phone-status-dot">デモ版</span>' +
      "</div>" +
      subTabsHtml +
      '<div class="gp-body">' +
      bodyHtml +
      "</div>" +
      '<div class="phone-status-bar">' +
      (gp.subTab === "scan"
        ? "※ 架空データによる動作体験です"
        : escapeHtml(gp.printStatus)) +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function renderDemoHtml(app) {
    if (app.demoType === "gatepass") {
      return renderGatePassDemoHtml(app);
    }

    if (app.demoType === "controller") {
      return (
        '<div class="phone-frame" aria-label="アプリ操作シミュレーション">' +
        '<div class="phone-notch" aria-hidden="true"></div>' +
        '<div class="phone-screen">' +
        '<div class="phone-appbar" style="background:' +
        escapeHtml(app.accentColor) +
        ';">' +
        '<span>DigiCar RC</span><span class="phone-status-dot">デモ接続</span>' +
        "</div>" +
        '<div class="phone-telemetry">' +
        '<div class="tele-box"><span class="tele-label">前方距離</span><strong id="demo-distance">' +
        state.demo.distanceCm +
        " cm</strong></div>" +
        '<div class="tele-box"><span class="tele-label">速度</span><strong id="demo-speed">' +
        escapeHtml(state.demo.speedMode) +
        "</strong></div>" +
        "</div>" +
        '<div class="rc-pad">' +
        '<button type="button" class="rc-btn rc-up" data-rc-cmd="前進">▲ 前進</button>' +
        '<div class="rc-mid">' +
        '<button type="button" class="rc-btn" data-rc-cmd="左旋回">◀ 左</button>' +
        '<button type="button" class="rc-btn rc-stop" data-rc-cmd="停止">■ 停止</button>' +
        '<button type="button" class="rc-btn" data-rc-cmd="右旋回">右 ▶</button>' +
        "</div>" +
        '<button type="button" class="rc-btn rc-down" data-rc-cmd="後退">▼ 後退</button>' +
        "</div>" +
        '<div class="rc-speed-row">' +
        '<button type="button" class="rc-mode-btn' +
        (state.demo.speedMode === "低速" ? " is-active" : "") +
        '" data-rc-speed="低速">低速</button>' +
        '<button type="button" class="rc-mode-btn' +
        (state.demo.speedMode === "標準" ? " is-active" : "") +
        '" data-rc-speed="標準">標準</button>' +
        '<button type="button" class="rc-mode-btn' +
        (state.demo.speedMode === "高速" ? " is-active" : "") +
        '" data-rc-speed="高速">高速</button>' +
        "</div>" +
        '<div class="phone-status-bar">状態：<span id="demo-last-cmd">' +
        escapeHtml(state.demo.lastCommand) +
        "</span></div>" +
        "</div>" +
        "</div>"
      );
    }

    if (app.demoType === "counter") {
      return (
        '<div class="phone-frame" aria-label="アプリ操作シミュレーション">' +
        '<div class="phone-notch" aria-hidden="true"></div>' +
        '<div class="phone-screen">' +
        '<div class="phone-appbar" style="background:' +
        escapeHtml(app.accentColor) +
        ';">' +
        "<span>部品メモ</span><span>試作中</span>" +
        "</div>" +
        '<div class="memo-card">' +
        '<div class="memo-label">部品名</div>' +
        '<div class="memo-part-name">' +
        escapeHtml(state.demo.partLabel) +
        "</div>" +
        '<div class="memo-count-row">' +
        '<span class="memo-label">必要数</span>' +
        '<strong class="memo-count" id="demo-part-count">' +
        state.demo.partCount +
        " 個</strong>" +
        "</div>" +
        '<div class="memo-add-row">' +
        '<button type="button" class="memo-btn" data-part-delta="-1">-1</button>' +
        '<button type="button" class="memo-btn" data-part-delta="1">+1</button>' +
        '<button type="button" class="memo-btn" data-part-delta="5">+5</button>' +
        '<button type="button" class="memo-btn" data-part-delta="10">+10</button>' +
        "</div>" +
        '<div class="phone-status-bar">ワンタップで数を記録できます</div>' +
        "</div>" +
        "</div>" +
        "</div>"
      );
    }

    var listHtml = state.demo.checklist
      .map(function (item, i) {
        return (
          '<button type="button" class="check-demo-item' +
          (item.checked ? " is-checked" : "") +
          '" data-check-idx="' +
          i +
          '">' +
          '<span class="check-box" aria-hidden="true">' +
          (item.checked ? "✓" : "") +
          "</span>" +
          "<span>" +
          escapeHtml(item.label) +
          "</span>" +
          "</button>"
        );
      })
      .join("");

    var doneCount = state.demo.checklist.filter(function (x) {
      return x.checked;
    }).length;

    return (
      '<div class="phone-frame" aria-label="アプリ操作シミュレーション">' +
      '<div class="phone-notch" aria-hidden="true"></div>' +
      '<div class="phone-screen">' +
      '<div class="phone-appbar" style="background:' +
      escapeHtml(app.accentColor) +
      ';">' +
      "<span>撮影チェック</span><span>" +
      doneCount +
      " / " +
      state.demo.checklist.length +
      "</span>" +
      "</div>" +
      '<div class="check-demo-list">' +
      listHtml +
      "</div>" +
      '<div class="phone-status-bar">タップで準備状況を切り替えられます</div>' +
      "</div>" +
      "</div>"
    );
  }

  function wireDemoControls() {
    var content = el("app-modal-panel");
    if (!content) return;

    content.querySelectorAll("[data-gp-subtab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.demo.gatepass.subTab = btn.getAttribute("data-gp-subtab");
        renderAppModalBody();
      });
    });

    content.querySelectorAll("[data-gp-dialect]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.demo.gatepass.dialect = btn.getAttribute("data-gp-dialect");
        renderAppModalBody();
      });
    });

    content.querySelectorAll("[data-gp-dest]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.demo.gatepass.destination = btn.getAttribute("data-gp-dest");
        renderAppModalBody();
      });
    });

    content.querySelectorAll("[data-gp-tts]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.demo.gatepass.ttsEnabled = !state.demo.gatepass.ttsEnabled;
        renderAppModalBody();
      });
    });

    content.querySelectorAll("[data-gp-scan]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var wid = btn.getAttribute("data-gp-scan");
        var gp = state.demo.gatepass;
        var worker = gp.workers.find(function (w) {
          return w.id === wid;
        });
        if (!worker) return;
        worker.out = !worker.out;
        var now = new Date();
        worker.time =
          String(now.getHours()).padStart(2, "0") +
          ":" +
          String(now.getMinutes()).padStart(2, "0");
        var surname = worker.name.split(" ")[0];
        gp.speechText = getDialectGreeting(gp.dialect, surname, gp.destination, !worker.out);
        speakGreetingIfEnabled(gp.speechText);
        renderAppModalBody();
      });
    });

    content.querySelectorAll("[data-gp-tape]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var w = parseInt(btn.getAttribute("data-gp-tape"), 10);
        state.demo.gatepass.tapeWidth = w;
        if (w === 12) {
          state.demo.gatepass.ecoMode = false;
        } else {
          state.demo.gatepass.ecoMode = true;
        }
        renderAppModalBody();
      });
    });

    content.querySelectorAll("[data-gp-eco]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (state.demo.gatepass.tapeWidth === 12) return;
        state.demo.gatepass.ecoMode = !state.demo.gatepass.ecoMode;
        renderAppModalBody();
      });
    });

    content.querySelectorAll("[data-gp-cut]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.demo.gatepass.cutMode = btn.getAttribute("data-gp-cut");
        renderAppModalBody();
      });
    });

    content.querySelectorAll("[data-gp-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var delta = parseInt(btn.getAttribute("data-gp-copy"), 10);
        state.demo.gatepass.copies = Math.max(1, Math.min(99, state.demo.gatepass.copies + delta));
        renderAppModalBody();
      });
    });

    content.querySelectorAll("[data-gp-print]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var gp = state.demo.gatepass;
        gp.printStatus =
          "テスト印刷を実行（" +
          gp.tapeWidth +
          "mm・" +
          gp.cutMode +
          "・" +
          gp.copies +
          "枚）";
        renderAppModalBody();
      });
    });

    content.querySelectorAll("[data-rc-cmd]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cmd = btn.getAttribute("data-rc-cmd");
        state.demo.lastCommand = cmd;
        if (cmd === "前進") {
          state.demo.distanceCm = Math.max(8, state.demo.distanceCm - 7);
        } else if (cmd === "後退") {
          state.demo.distanceCm = Math.min(180, state.demo.distanceCm + 9);
        } else if (cmd === "左旋回" || cmd === "右旋回") {
          state.demo.distanceCm = Math.min(160, Math.max(18, state.demo.distanceCm + (cmd === "左旋回" ? 4 : -3)));
        }
        var cmdEl = el("demo-last-cmd");
        var distEl = el("demo-distance");
        if (cmdEl) cmdEl.textContent = cmd;
        if (distEl) distEl.textContent = state.demo.distanceCm + " cm";
      });
    });

    content.querySelectorAll("[data-rc-speed]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.demo.speedMode = btn.getAttribute("data-rc-speed");
        var spdEl = el("demo-speed");
        if (spdEl) spdEl.textContent = state.demo.speedMode;
        content.querySelectorAll("[data-rc-speed]").forEach(function (b) {
          b.classList.toggle("is-active", b.getAttribute("data-rc-speed") === state.demo.speedMode);
        });
      });
    });

    content.querySelectorAll("[data-part-delta]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var delta = parseInt(btn.getAttribute("data-part-delta"), 10);
        state.demo.partCount = Math.max(0, state.demo.partCount + delta);
        var cEl = el("demo-part-count");
        if (cEl) cEl.textContent = state.demo.partCount + " 個";
      });
    });

    content.querySelectorAll("[data-check-idx]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = parseInt(btn.getAttribute("data-check-idx"), 10);
        if (state.demo.checklist[idx]) {
          state.demo.checklist[idx].checked = !state.demo.checklist[idx].checked;
          renderAppModalBody();
        }
      });
    });
  }

  function renderAppModalBody() {
    var app = DATA.apps[state.activeAppIndex];
    if (!app) return;

    // App switcher chips
    var switcher = el("app-modal-switcher");
    switcher.innerHTML = DATA.apps
      .map(function (item, idx) {
        var shortLabel = item.name
          .replace("（追加予定枠）", "")
          .replace("（サンプル）", "")
          .replace("入門証・ガラスバッチ管理システム（GatePass Manager）", "GatePass Manager");
        return (
          '<button type="button" class="switcher-chip' +
          (idx === state.activeAppIndex ? " is-active" : "") +
          '" data-app-index="' +
          idx +
          '">' +
          escapeHtml(shortLabel) +
          "</button>"
        );
      })
      .join("");

    switcher.querySelectorAll("[data-app-index]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeAppIndex = parseInt(btn.getAttribute("data-app-index"), 10);
        renderAppModalBody();
      });
    });

    el("app-modal-title").textContent = app.name;
    el("app-modal-desc").textContent = app.description;

    var techEl = el("app-modal-tech-stack");
    if (techEl) {
      if (Array.isArray(app.techStack) && app.techStack.length > 0) {
        techEl.innerHTML = app.techStack
          .map(function (t) {
            return '<span class="tag-chip">' + escapeHtml(t) + "</span>";
          })
          .join("");
        techEl.hidden = false;
      } else {
        techEl.hidden = true;
      }
    }

    var highlightsEl = el("app-modal-highlights");
    highlightsEl.innerHTML = (app.highlights || [])
      .map(function (point) {
        return (
          '<li class="hanging-item">' +
          '<span class="hanging-bullet" aria-hidden="true">・</span>' +
          '<span class="hanging-body">' +
          escapeHtml(point) +
          "</span>" +
          "</li>"
        );
      })
      .join("");

    var noticeEl = el("app-modal-sample-notice");
    if (app.sampleNotice) {
      noticeEl.textContent = app.sampleNotice;
      noticeEl.hidden = false;
    } else {
      noticeEl.hidden = true;
    }

    // Tab active state
    el("tab-app-demo").classList.toggle("is-active", state.activeAppTab === "demo");
    el("tab-app-demo").setAttribute("aria-selected", state.activeAppTab === "demo" ? "true" : "false");
    el("tab-app-video").classList.toggle("is-active", state.activeAppTab === "video");
    el("tab-app-video").setAttribute("aria-selected", state.activeAppTab === "video" ? "true" : "false");

    var panel = el("app-modal-panel");
    if (state.activeAppTab === "demo") {
      panel.innerHTML =
        renderDemoHtml(app) +
        '<p class="panel-caption">※ ブラウザ上で操作感を試せるシミュレーション枠です（実アプリ差し替え対応）</p>';
      wireDemoControls();
    } else {
      if (app.videoSrc) {
        panel.innerHTML =
          '<video class="app-intro-video" controls playsinline preload="metadata">' +
          '<source src="' +
          escapeHtml(app.videoSrc) +
          '">' +
          "</video>";
      } else {
        panel.innerHTML =
          '<div class="video-placeholder">' +
          '<div class="video-placeholder-icon" aria-hidden="true">▶</div>' +
          "<p><strong>紹介動画の準備スペース</strong></p>" +
          "<p>Androidエミュレータの画面録画や紹介動画（MP4 / 15〜30秒程度）を <code>assets/apps/</code> に配置すると、この枠内で再生できます。</p>" +
          "</div>";
      }
    }
  }

  function openAppModal(index, triggerEl) {
    state.activeAppIndex = index >= 0 && index < DATA.apps.length ? index : 0;
    state.activeAppTab = "demo";
    renderAppModalBody();
    openModal("app-modal", triggerEl);
  }

  function initAppModalTabs() {
    el("tab-app-demo").addEventListener("click", function () {
      state.activeAppTab = "demo";
      renderAppModalBody();
    });
    el("tab-app-video").addEventListener("click", function () {
      state.activeAppTab = "video";
      renderAppModalBody();
    });
  }

  /* ----------------------------------------
     Keyboard Shortcuts
     ---------------------------------------- */
  function initKeyboard() {
    document.addEventListener("keydown", function (ev) {
      if (!state.openModalId) return;
      if (ev.key === "Escape") {
        ev.preventDefault();
        closeActiveModal(true);
        return;
      }
      if (state.openModalId === "photo-modal") {
        if (ev.key === "ArrowLeft") {
          ev.preventDefault();
          renderLightboxPhoto(state.activePhotoIndex - 1);
        } else if (ev.key === "ArrowRight") {
          ev.preventDefault();
          renderLightboxPhoto(state.activePhotoIndex + 1);
        } else if (ev.key === "+" || ev.key === "=") {
          ev.preventDefault();
          setPhotoZoom(state.zoom + 0.5);
        } else if (ev.key === "-") {
          ev.preventDefault();
          setPhotoZoom(state.zoom - 0.5);
        } else if (ev.key === "0") {
          ev.preventDefault();
          resetPhotoZoom();
        }
      }
    });
  }

  /* ----------------------------------------
     Bootstrap
     ---------------------------------------- */
  function init() {
    renderSiteChrome();
    renderFeaturedWorks();
    renderFeaturedAppCard();
    renderFeaturedPhotoCard();
    renderFeaturedCraftCard();
    renderProfile();

    var profileBtn = el("btn-secret-profile");
    if (profileBtn) {
      profileBtn.addEventListener("click", function (ev) {
        openModal("profile-modal", ev.currentTarget);
      });
    }

    var secretBtn = el("btn-secret-comment");
    if (secretBtn) {
      secretBtn.addEventListener("click", function (ev) {
        openSecretModal(ev.currentTarget);
      });
    }

    wireModalDismiss("work-modal");
    wireModalDismiss("app-modal");
    wireModalDismiss("photo-modal");
    wireModalDismiss("craft-modal");
    wireModalDismiss("profile-modal");
    wireModalDismiss("secret-modal");

    initLightboxInteractions();
    initAppModalTabs();
    initKeyboard();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
