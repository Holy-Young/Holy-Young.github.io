/*!
 * hero-video.js · 首屏「跟随鼠标的人」
 * ------------------------------------------------------------
 * 水平移动鼠标时擦除视频时间轴，画面里的人会跟着转头看向光标。
 *
 * 实现要点：
 *   1. mousemove 只累加「目标进度」，不直接 seek，避免高频 seek 抖动；
 *   2. requestAnimationFrame 里把 currentTime 平滑追上目标，天然带惯性与限速；
 *   3. seek 状态由 seeking/seeked 事件自行跟踪，并带看门狗兜底，
 *      浏览器吞掉某次 seek 时会自动重发，避免画面卡死在某一帧；
 *   4. 鼠标静止一段时间后，视频极慢地来回漂移，首屏不会「死」在某一帧；
 *   5. 触屏没有横向鼠标，改为按住拖动擦除；
 *   6. 视频缺失或加载失败时静默降级为静态封面。
 *
 * 视频路径与灵敏度统一在 data/site-config.js 的 hero.video 中配置。
 */
(function () {
  "use strict";

  var heroCfg = (window.SITE_CONFIG && window.SITE_CONFIG.hero) || {};
  var videoCfg = heroCfg.video || {};

  var video = document.querySelector("[data-hero-video]");
  if (!video) return;

  var SENSITIVITY = parseFloat(videoCfg.sensitivity || 0.9);
  var IDLE_MS = 2200;          // 鼠标静止多久后开始漂移
  var IDLE_SPEED = 1 / 34;     // 漂移速度：每秒走完视频的比例
  var DRAG_SCALE = 1.2;        // 触屏拖动的灵敏度倍率
  var EPS = 0.004;             // 小于该误差不触发 seek
  var SEEK_TIMEOUT = 700;      // seek 看门狗：超过这个时间认为被浏览器丢弃

  var reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var isReduced = function () { return reduceMQ.matches; };
  var now = function () { return performance.now(); };

  var hero = document.getElementById("top");
  var hint = document.getElementById("hero-hint");

  var duration = 0;
  var pos = 0;            // 当前归一化进度 0~1
  var target = 0;         // 目标归一化进度 0~1
  var lastX = null;
  var moved = 0;          // 累计横向位移，用于判断「用户确实在操作」
  var idleTimer = null;
  var drifting = false;
  var driftDir = 1;
  var heroActive = true;  // 首屏是否在视口内
  var dragging = false;
  var dragX = 0;
  var seeking = false;    // 自维护的 seek 状态（不依赖 video.seeking）
  var seekAt = 0;

  /* ---------- 资源装载 ---------- */
  function applySource() {
    if (videoCfg.poster) video.poster = videoCfg.poster;

    var frag = document.createDocumentFragment();
    if (videoCfg.webm) {
      var webm = document.createElement("source");
      webm.src = videoCfg.webm;
      webm.type = "video/webm";
      frag.appendChild(webm);
    }
    if (videoCfg.mp4) {
      var mp4 = document.createElement("source");
      mp4.src = videoCfg.mp4;
      mp4.type = "video/mp4";
      frag.appendChild(mp4);
    }
    if (!frag.childNodes.length) return;

    video.appendChild(frag);
    try { video.load(); } catch (e) { /* 忽略 */ }
  }

  /* ---------- 时间轴 ---------- */
  function clamp(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function scrubBy(ratio) {
    if (!duration) return;
    target = clamp(target + ratio);
    drifting = false;
  }

  /* 把视频推到目标位置；由 RAF 循环调用 */
  function applyTarget() {
    if (!duration) return;
    var wanted = target * duration;
    if (Math.abs(video.currentTime - wanted) <= EPS) return;
    try {
      video.currentTime = wanted;
      seeking = true;
      seekAt = now();
    } catch (e) { /* 忽略 */ }
  }

  function frame() {
    if (duration > 0) {
      if (drifting) {
        target = clamp(target + driftDir * IDLE_SPEED);
        if (target >= 1) { target = 1; driftDir = -1; }
        else if (target <= 0) { target = 0; driftDir = 1; }
      }

      if (!seeking) {
        applyTarget();
      } else if (now() - seekAt > SEEK_TIMEOUT) {
        // 看门狗：这次 seek 被浏览器丢弃（seeking/seeked 没回来），重新发起
        seeking = false;
        applyTarget();
      }

      pos = video.currentTime / duration;
    }
    requestAnimationFrame(frame);
  }

  /* ---------- 交互 ---------- */
  function hideHint() {
    if (hint && !hint.classList.contains("is-hidden")) {
      hint.classList.add("is-hidden");
    }
  }

  function bumpIdle() {
    if (idleTimer) window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(function () {
      if (!isReduced()) drifting = true;
    }, IDLE_MS);
  }

  function onMouseMove(e) {
    if (!heroActive || dragging) return;

    if (lastX === null) { lastX = e.clientX; bumpIdle(); return; }
    var dx = e.clientX - lastX;
    lastX = e.clientX;

    if (!dx) { bumpIdle(); return; }

    moved += Math.abs(dx);
    if (moved > 26) hideHint();

    scrubBy((dx / Math.max(window.innerWidth, 1)) * SENSITIVITY);
    bumpIdle();
  }

  function onPointerDown(e) {
    if (e.pointerType === "mouse") return;
    dragging = true;
    dragX = e.clientX;
    hideHint();
  }

  function onDragMove(e) {
    if (!dragging || !heroActive) return;
    var dx = e.clientX - dragX;
    dragX = e.clientX;
    if (!dx) return;
    moved += Math.abs(dx);
    if (moved > 26) hideHint();
    scrubBy((dx / Math.max(window.innerWidth, 1)) * SENSITIVITY * DRAG_SCALE);
    bumpIdle();
  }

  function onPointerUp() {
    if (!dragging) return;
    dragging = false;
    bumpIdle();
  }

  /* ---------- 启动 ---------- */
  function boot() {
    applySource();

    video.addEventListener("loadedmetadata", function () {
      duration = video.duration || 0;
      if (!duration) return;
      target = clamp(target);
      // 触发一次解码，让首帧立刻可见（封面已覆盖等待期）
      applyTarget();
    });

    video.addEventListener("error", function () { duration = 0; });

    video.addEventListener("seeking", function () {
      seeking = true;
      seekAt = now();
    });

    video.addEventListener("seeked", function () {
      seeking = false;
      // seek 期间目标可能又变了，这里补一次，保证紧跟光标
      applyTarget();
    });

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onDragMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    window.addEventListener("blur", function () { lastX = null; });

    if (hero && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { heroActive = entry.isIntersecting; });
      }, { threshold: 0 });
      io.observe(hero);
    }

    // 提示语兜底：用户始终不移动鼠标时也自动淡出
    window.setTimeout(hideHint, 11000);

    requestAnimationFrame(frame);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.HYHeroVideo = {
    get progress() { return pos; },
    get target() { return target; },
    get duration() { return duration; },
    get seeking() { return seeking; },
    scrub: function (ratio) { scrubBy(ratio); }
  };
})();
