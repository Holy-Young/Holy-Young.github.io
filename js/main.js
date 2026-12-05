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

  function getCoverSvg(type) {
    if (type === "score") {
      return `
        <svg viewBox="0 0 280 86" fill="none" aria-hidden="true">
          <rect x="0" y="14" width="124" height="66" rx="10" fill="#ffffff" stroke="#bfdbfe"/>
          <rect x="12" y="26" width="52" height="8" rx="4" fill="#93c5fd"/>
          <rect x="12" y="42" width="96" height="6" rx="3" fill="#e2e8f0"/>
          <rect x="12" y="54" width="76" height="6" rx="3" fill="#e2e8f0"/>
          <rect x="138" y="8" width="142" height="72" rx="10" fill="#ffffff" stroke="#bfdbfe"/>
          <rect x="152" y="50" width="16" height="18" rx="4" fill="#93c5fd"/>
          <rect x="176" y="38" width="16" height="30" rx="4" fill="#3b82f6"/>
          <rect x="200" y="24" width="16" height="44" rx="4" fill="#1d4ed8"/>
          <rect x="224" y="32" width="16" height="36" rx="4" fill="#60a5fa"/>
          <circle cx="256" cy="24" r="10" fill="#dcfce7"/>
          <path d="m251.5 24 3 3 6-6" stroke="#059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `;
    }
    if (type === "blocks") {
      return `
        <svg viewBox="0 0 280 86" fill="none" aria-hidden="true">
          <rect x="4" y="14" width="118" height="24" rx="7" fill="#0d9488"/>
          <circle cx="18" cy="26" r="4" fill="#ccfbf1"/>
          <rect x="28" y="23" width="64" height="6" rx="3" fill="#ffffff" fill-opacity="0.9"/>
          <rect x="20" y="42" width="136" height="24" rx="7" fill="#0284c7"/>
          <circle cx="34" cy="54" r="4" fill="#e0f2fe"/>
          <rect x="44" y="51" width="84" height="6" rx="3" fill="#ffffff" fill-opacity="0.9"/>
          <rect x="172" y="18" width="104" height="58" rx="10" fill="#ffffff" stroke="#99f6e4"/>
          <circle cx="224" cy="43" r="14" fill="#f0fdfa" stroke="#0d9488" stroke-width="2"/>
          <path d="M220 38v10l9-5-9-5Z" fill="#0d9488"/>
        </svg>
      `;
    }
    if (type === "python") {
      return `
        <svg viewBox="0 0 280 86" fill="none" aria-hidden="true">
          <rect x="0" y="8" width="280" height="72" rx="10" fill="#0f172a"/>
          <circle cx="16" cy="21" r="3.5" fill="#fb7185"/>
          <circle cx="28" cy="21" r="3.5" fill="#fbbf24"/>
          <circle cx="40" cy="21" r="3.5" fill="#34d399"/>
          <rect x="16" y="34" width="54" height="6" rx="3" fill="#38bdf8"/>
          <rect x="76" y="34" width="82" height="6" rx="3" fill="#fbbf24"/>
          <rect x="28" y="47" width="42" height="6" rx="3" fill="#a78bfa"/>
          <rect x="76" y="47" width="112" height="6" rx="3" fill="#cbd5e1"/>
          <rect x="28" y="60" width="96" height="6" rx="3" fill="#34d399"/>
          <rect x="218" y="24" width="46" height="40" rx="8" fill="#1e293b" stroke="#334155"/>
          <text x="241" y="49" text-anchor="middle" fill="#fbbf24" font-family="monospace" font-size="16" font-weight="700">.py</text>
        </svg>
      `;
    }
    return `
      <svg viewBox="0 0 280 86" fill="none" aria-hidden="true">
        <rect x="0" y="10" width="280" height="68" rx="10" fill="#ffffff" stroke="#e2e8f0"/>
        <rect x="16" y="26" width="120" height="10" rx="5" fill="#cbd5e1"/>
        <rect x="16" y="46" width="180" height="8" rx="4" fill="#e2e8f0"/>
      </svg>
    `;
  }

  function renderProfile() {
    const { profile } = config;
    if (!profile) return;

    const brandName = document.getElementById("brand-name");
    const brandRole = document.getElementById("brand-role");
    const focusPanel = document.getElementById("focus-panel-list");
    const emailLink = document.getElementById("email-link");
    const mailtoBtn = document.getElementById("mailto-btn");

    if (brandName) brandName.textContent = profile.name;
    if (brandRole) brandRole.textContent = profile.role;
    if (emailLink) {
      emailLink.textContent = profile.email;
      emailLink.href = `mailto:${profile.email}`;
    }
    if (mailtoBtn) {
      mailtoBtn.href = `mailto:${profile.email}`;
    }

    if (focusPanel && Array.isArray(profile.focusAreas)) {
      const icons = ["AI", "{ }", "PY"];
      focusPanel.innerHTML = profile.focusAreas
        .map(
          (item, index) => `
          <div class="focus-item">
            <div class="focus-icon" aria-hidden="true">${esc(icons[index] || "0" + (index + 1))}</div>
            <div>
              <h3>${esc(item.title)}</h3>
              <p>${esc(item.desc)}</p>
            </div>
          </div>
        `
        )
        .join("");
    }
  }

  function renderProjects() {
    const grid = document.getElementById("featured-grid");
    const statEl = document.getElementById("stat-projects");
    const projects = config.featuredProjects || [];

    if (statEl) statEl.textContent = String(projects.length);
    if (!grid) return;

    grid.innerHTML = projects
      .map(
        (item) => `
        <article class="project-card reveal">
          <div class="project-cover project-cover--${esc(item.coverType || "score")}">
            <div class="cover-top">
              <span class="status-badge">${esc(item.status || "在线")}</span>
              <span class="cover-cat">${esc(item.category || "")}</span>
            </div>
            <div class="cover-visual">
              ${getCoverSvg(item.coverType)}
            </div>
          </div>
          <div class="project-body">
            <h3 class="project-title">${esc(item.title)}</h3>
            <p class="project-desc">${esc(item.description)}</p>
            <div class="tag-row">
              ${(item.tags || []).map((tag) => `<span class="tag">${esc(tag)}</span>`).join("")}
            </div>
            <a class="card-link" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">
              <span>访问在线站点</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </article>
      `
      )
      .join("");
  }

  function renderLabWorks() {
    const grid = document.getElementById("lab-grid");
    const statEl = document.getElementById("stat-lab");
    const works = config.labWorks || [];

    if (statEl) statEl.textContent = String(works.length);
    if (!grid) return;

    grid.innerHTML = works
      .map(
        (item, idx) => `
        <a class="lab-card reveal" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">
          <div class="lab-card-top">
            <span class="lab-badge lab-badge--${esc(item.accent || "blue")}">${esc(item.badge || "微工具")}</span>
            <span class="lab-index">#${String(idx + 1).padStart(2, "0")}</span>
          </div>
          <h3 class="lab-title">${esc(item.title)}</h3>
          <p class="lab-desc">${esc(item.description)}</p>
          <div class="tag-row">
            ${(item.tags || []).map((tag) => `<span class="tag">${esc(tag)}</span>`).join("")}
          </div>
          <div class="lab-footer">
            <span>打开体验</span>
            <span class="lab-path">${esc(item.url.replace(/\/index\.html$/, "/"))} ↗</span>
          </div>
        </a>
      `
      )
      .join("");
  }

  function setupNavigation() {
    const toggle = document.getElementById("nav-toggle");
    const nav = document.getElementById("primary-nav");
    if (!toggle || !nav) return;

    const closeNav = () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("click", (e) => {
      if (!nav.contains(e.target) && !toggle.contains(e.target)) {
        closeNav();
      }
    });
  }

  function setupCopyEmail() {
    const btn = document.getElementById("copy-email-btn");
    const label = document.getElementById("copy-email-text");
    const email = config.profile && config.profile.email;
    if (!btn || !label || !email) return;

    let timer = null;
    const showCopied = () => {
      label.textContent = "已复制邮箱";
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        label.textContent = "复制邮箱";
      }, 2200);
    };

    btn.addEventListener("click", async () => {
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(email);
          showCopied();
          return;
        } catch (err) {
          /* fallback below */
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

  function setupReveal() {
    const nodes = document.querySelectorAll(".reveal");
    if (!nodes.length) return;

    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    nodes.forEach((node) => observer.observe(node));
  }

  function setFooterYear() {
    const yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  renderProfile();
  renderProjects();
  renderLabWorks();
  setupNavigation();
  setupCopyEmail();
  setupReveal();
  setFooterYear();
})();
