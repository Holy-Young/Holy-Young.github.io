(() => {
  "use strict";

  const config = window.SITE_CONFIG;
  if (!config) return;

  const esc = (str) =>
    String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const byId = (id) => document.getElementById(id);
  const pad2 = (n) => String(n).padStart(2, "0");

  /* ---------- 首屏 ---------- */
  function renderHero() {
    const profile = config.profile || {};
    const hero = config.hero || {};

    const title = byId("hero-tagline");
    if (title && profile.tagline) {
      const parts = String(profile.tagline).split(/[，,]/);
      const head = (parts.shift() || "").trim();
      const tail = parts.join("，").trim();
      title.textContent = "";
      const line1 = document.createElement("span");
      line1.className = "line";
      line1.textContent = head;
      title.appendChild(line1);
      if (tail) {
        const line2 = document.createElement("span");
        line2.className = "line line-dim";
        line2.textContent = tail;
        title.appendChild(line2);
      }
    }

    const ghost = byId("hero-ghost");
    if (ghost) ghost.textContent = hero.ghost || "";

    const bio = byId("hero-bio");
    if (bio && profile.bio) bio.textContent = profile.bio;
  }

  /* ---------- 首屏打字机 ---------- */
  function renderTypewriter() {
    const hero = config.hero || {};
    const text = hero.typewriter || "";
    const target = byId("typewriter-text");
    const full = byId("hero-type-full");
    const holder = target ? target.closest(".hero-type") : null;

    if (full) full.textContent = text;
    if (!target || !text) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const speed = Number(hero.typewriterSpeed) || 38;

    if (reduce) {
      target.textContent = text;
      if (holder) holder.classList.add("is-done");
      return;
    }

    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      target.textContent = text.slice(0, index);
      if (index >= text.length) {
        window.clearInterval(timer);
        if (holder) holder.classList.add("is-done");
      }
    }, speed);
  }

  /* ---------- 首屏胶囊按钮 ---------- */
  function renderHeroPills() {
    const wrap = byId("hero-pills");
    const pills = (config.hero && config.hero.pills) || [];
    if (!wrap) return;

    wrap.innerHTML = pills
      .map((pill) => {
        const variant = pill.variant === "solid" ? " pill--solid" : "";
        if (pill.action === "copy") {
          return (
            '<button type="button" class="pill pill-copy' + variant + '" data-copy-email>' +
            esc(pill.label) +
            '<span class="pill-toast" data-copy-toast>已复制邮箱</span>' +
            "</button>"
          );
        }
        const target = pill.external ? ' target="_blank" rel="noopener noreferrer"' : "";
        return (
          '<a class="pill' + variant + '" href="' + esc(pill.href || "#") + '"' + target + ">" +
          esc(pill.label) +
          "</a>"
        );
      })
      .join("");
  }

  /* ---------- 教学方向（首屏之后的方向索引） ---------- */
  function renderFocusAreas() {
    const list = byId("focus-panel-list");
    const areas = (config.profile && config.profile.focusAreas) || [];
    if (!list) return;
    list.innerHTML = areas
      .map((item, index) =>
        '<li>' +
          '<span class="side-idx">' + pad2(index + 1) + '</span>' +
          '<span class="side-name">' + esc(item.title) + '</span>' +
          '<span class="side-note">' + esc(item.desc) + '</span>' +
        '</li>'
      )
      .join("");
  }

  /* ---------- 数字统计（由配置推导，不写死） ---------- */
  function renderStats() {
    const projects = config.featuredProjects || [];
    const lab = config.labWorks || [];
    const areas = (config.profile && config.profile.focusAreas) || [];
    const set = (id, value) => {
      const el = byId(id);
      if (!el) return;
      el.setAttribute("data-count", String(value));
      el.textContent = String(value);
    };
    set("stat-projects", projects.length);
    set("stat-lab", lab.length);
    set("stat-works", projects.length);
    set("stat-tools", lab.length);
    set("stat-areas", areas.length);
  }

  /* ---------- 核心教学作品 ---------- */
  function renderProjects() {
    const grid = byId("featured-grid");
    const projects = config.featuredProjects || [];
    if (!grid) return;

    grid.innerHTML = projects
      .map((item, index) => {
        const shot = item.cover
          ? '<div class="wrow-shot" data-spotlight data-tilt="3">' +
              '<img src="' + esc(item.cover) + '" alt="' + esc(item.title) + ' 界面截图" loading="lazy" decoding="async">' +
            '</div>'
          : '<div class="wrow-shot wrow-shot--pending"><span class="pending-txt">界面截图待补</span></div>';

        return '<article class="wrow" data-reveal="up" data-reveal-delay="' + (index * 0.06) + '">' +
            '<div class="wrow-num" data-scramble>' + pad2(index + 1) + '</div>' +
            '<div class="wrow-main">' +
              '<div class="wrow-head">' +
                '<h3>' + esc(item.title) + '</h3>' +
                '<span class="wrow-status"><i></i>' + esc(item.status || "在线运行") + '</span>' +
              '</div>' +
              '<p class="wrow-cat">' + esc(item.category || "") + '</p>' +
              '<p class="wrow-desc">' + esc(item.description) + '</p>' +
              '<div class="wrow-tags">' +
                (item.tags || []).map((tag) => '<span>' + esc(tag) + '</span>').join("") +
              '</div>' +
              '<a class="wrow-link" href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer" data-cursor-label="打开">访问在线站点 <b>↗</b></a>' +
            '</div>' +
            shot +
          '</article>';
      })
      .join("");
  }

  /* ---------- 实验室微工具（横向长廊卡片） ---------- */
  function renderLabWorks() {
    const grid = byId("lab-grid");
    const works = config.labWorks || [];
    if (!grid) return;

    grid.innerHTML = works
      .map((item, index) => {
        const shot = item.cover
          ? '<div class="lcard-shot">' +
              '<img src="' + esc(item.cover) + '" alt="' + esc(item.title) + ' 界面截图" loading="lazy" decoding="async">' +
            '</div>'
          : '<div class="lcard-shot lcard-shot--pending"><span class="pending-txt">界面截图待补</span></div>';

        return '<a class="lcard" href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer" data-cursor-label="体验">' +
            shot +
            '<div class="lcard-body">' +
              '<span class="lcard-idx">' + pad2(index + 1) + '</span>' +
              '<h3>' + esc(item.title) + '</h3>' +
              '<span class="lcard-badge">' + esc(item.badge || "微工具") + '</span>' +
              '<p>' + esc(item.description) + '</p>' +
              '<div class="lcard-tags">' +
                (item.tags || []).map((tag) => '<span>' + esc(tag) + '</span>').join("") +
              '</div>' +
            '</div>' +
          '</a>';
      })
      .join("");
  }

  /* ---------- 品牌、邮箱与关于 ---------- */
  function renderProfile() {
    const profile = config.profile || {};
    const brandName = byId("brand-name");
    const emailLink = byId("email-link");
    const mailtoBtn = byId("mailto-btn");
    const aboutText = byId("about-text");

    if (brandName && profile.name) brandName.textContent = profile.name;
    if (emailLink && profile.email) {
      emailLink.textContent = profile.email;
      emailLink.href = "mailto:" + profile.email;
    }
    if (mailtoBtn && profile.email) mailtoBtn.href = "mailto:" + profile.email;
    if (aboutText && profile.bio) aboutText.textContent = profile.bio;
  }

  /* ---------- 移动端导航 ---------- */
  function setupNavigation() {
    const toggle = byId("nav-toggle");
    const overlay = byId("nav-overlay");
    if (!toggle || !overlay) return;

    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      overlay.classList.toggle("is-open", open);
      overlay.setAttribute("aria-hidden", open ? "false" : "true");
      document.body.classList.toggle("nav-open", open);
    };

    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    overlay.querySelectorAll("a").forEach((link) =>
      link.addEventListener("click", () => setOpen(false))
    );

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setOpen(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 680) setOpen(false);
    });
  }

  /* ---------- 顶栏滚动状态 ---------- */
  function setupHeaderScroll() {
    const header = byId("site-header");
    if (!header) return;

    const update = () => {
      header.classList.toggle("is-scrolled", window.pageYOffset > 24);
    };

    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* ---------- 复制邮箱 ---------- */
  function setupCopyEmail() {
    const btn = byId("copy-email-btn");
    const label = byId("copy-email-text");
    const email = config.profile && config.profile.email;
    if (!email) return;

    let timer = null;

    const showCopied = (source) => {
      if (source === "button" && label) {
        label.textContent = "已复制邮箱";
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => { label.textContent = "复制邮箱"; }, 2200);
      }
      if (source === "pill") {
        const toast = document.querySelector("[data-copy-toast]");
        if (toast) {
          toast.classList.add("is-on");
          if (timer) clearTimeout(timer);
          timer = setTimeout(() => toast.classList.remove("is-on"), 2200);
        }
      }
    };

    const fallbackCopy = () => {
      const helper = document.createElement("textarea");
      helper.value = email;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      document.body.removeChild(helper);
      return ok;
    };

    const copy = async (source) => {
      let ok = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          ok = true;
        }
      } catch (err) {
        ok = false;
      }
      if (!ok) ok = fallbackCopy();
      if (ok) showCopied(source);
    };

    if (btn) btn.addEventListener("click", () => copy("button"));

    document.querySelectorAll("[data-copy-email]").forEach((el) =>
      el.addEventListener("click", () => copy("pill"))
    );
  }

  /* ---------- 首屏提示语（触屏设备换文案） ---------- */
  function setupHeroHint() {
    const hint = byId("hero-hint");
    if (!hint) return;
    const label = hint.querySelector(".hero-hint-text");
    if (!label) return;
    if (window.matchMedia("(pointer: coarse)").matches) {
      label.textContent = "按住拖动，让他转头看向你";
    }
  }

  /* ---------- 页脚年份 ---------- */
  function setFooterYear() {
    const yearEl = byId("current-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  document.documentElement.classList.add("js-ready");

  renderHero();
  renderTypewriter();
  renderHeroPills();
  renderProfile();
  renderFocusAreas();
  renderStats();
  renderProjects();
  renderLabWorks();
  setupNavigation();
  setupHeaderScroll();
  setupCopyEmail();
  setupHeroHint();
  setFooterYear();
})();
