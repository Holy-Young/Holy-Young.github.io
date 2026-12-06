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

    const bio = byId("hero-bio");
    if (bio && profile.bio) bio.textContent = profile.bio;
  }

  /* ---------- 教学方向（首屏侧栏索引） ---------- */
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
          ? '<div class="wrow-shot" data-spotlight data-tilt="4">' +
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

  /* ---------- 品牌与邮箱 ---------- */
  function renderProfile() {
    const profile = config.profile || {};
    const brandName = byId("brand-name");
    const brandRole = byId("brand-role");
    const emailLink = byId("email-link");
    const mailtoBtn = byId("mailto-btn");

    if (brandName && profile.name) brandName.textContent = profile.name;
    if (brandRole && profile.role) brandRole.textContent = profile.role;
    if (emailLink && profile.email) {
      emailLink.textContent = profile.email;
      emailLink.href = "mailto:" + profile.email;
    }
    if (mailtoBtn && profile.email) mailtoBtn.href = "mailto:" + profile.email;
  }

  /* ---------- 移动端导航 ---------- */
  function setupNavigation() {
    const toggle = byId("nav-toggle");
    const nav = byId("primary-nav");
    if (!toggle || !nav) return;

    const closeNav = () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNav));

    document.addEventListener("click", (e) => {
      if (!nav.contains(e.target) && !toggle.contains(e.target)) closeNav();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 680) closeNav();
    });
  }

  /* ---------- 复制邮箱 ---------- */
  function setupCopyEmail() {
    const btn = byId("copy-email-btn");
    const label = byId("copy-email-text");
    const email = config.profile && config.profile.email;
    if (!btn || !label || !email) return;

    let timer = null;
    const showCopied = () => {
      label.textContent = "已复制邮箱";
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => { label.textContent = "复制邮箱"; }, 2200);
    };

    btn.addEventListener("click", async () => {
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(email);
          showCopied();
          return;
        } catch (err) {
          /* 落到兜底实现 */
        }
      }

      const helper = document.createElement("textarea");
      helper.value = email;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      try {
        document.execCommand("copy");
        showCopied();
      } catch (err) {
        label.textContent = email;
      } finally {
        document.body.removeChild(helper);
      }
    });
  }

  /* ---------- 页脚年份与顶栏时钟 ---------- */
  function setFooterYear() {
    const yearEl = byId("current-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  function setupClock() {
    const clock = byId("clock");
    if (!clock) return;
    const tick = () => {
      clock.textContent = new Date().toTimeString().slice(0, 8);
    };
    tick();
    window.setInterval(tick, 1000);
  }

  renderHero();
  renderProfile();
  renderFocusAreas();
  renderStats();
  renderProjects();
  renderLabWorks();
  setupNavigation();
  setupCopyEmail();
  setFooterYear();
  setupClock();
})();
