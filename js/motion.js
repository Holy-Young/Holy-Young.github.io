/*!
 * motion.js · Holy Young 个人主页动效引擎
 * ------------------------------------------------------------
 * 自托管依赖：Lenis (MIT) + GSAP ScrollTrigger（免费商用）
 * 全部动效遵循 prefers-reduced-motion；依赖缺失时自动降级为原生实现。
 * 约定：所有可动元素用 data-* 标记，脚本自动接管，不侵入页面结构。
 */
(function () {
  "use strict";

  var reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fineMQ = window.matchMedia("(hover: hover) and (pointer: fine)");
  var isReduced = function () { return reduceMQ.matches; };
  var isFine = function () { return fineMQ.matches && !isReduced(); };

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var hasGsap = Boolean(gsap && ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  var lenis = null;
  var HEADER_OFFSET = 72;

  /* ---------- 1. 平滑滚动（Lenis） ---------- */
  function initLenis() {
    if (!window.Lenis || isReduced()) return;
    try {
      lenis = new window.Lenis({
        lerp: 0.1,
        anchors: false,
        smoothWheel: true,
        syncTouch: false
      });
    } catch (e) {
      lenis = null;
      return;
    }
    if (hasGsap) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var tick = function (time) { lenis.raf(time); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }
  }

  /* ---------- 2. 锚点导航（统一交给滚动引擎，保证吸顶偏移） ---------- */
  function initAnchors() {
    var links = document.querySelectorAll('a[href^="#"]');
    Array.prototype.forEach.call(links, function (link) {
      link.addEventListener("click", function (e) {
        var id = link.getAttribute("href");
        if (!id || id === "#") return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        if (lenis) {
          lenis.scrollTo(target, { offset: -HEADER_OFFSET, duration: 1.2 });
        } else {
          var top = target.getBoundingClientRect().top + window.pageYOffset - HEADER_OFFSET;
          window.scrollTo({ top: top, behavior: isReduced() ? "auto" : "smooth" });
        }
      });
    });
  }

  /* ---------- 3. 滚动进场（reveal） ---------- */
  var REVEAL_VARIANTS = ["up", "clip", "fade", "scale", "left"];

  function initReveal() {
    var nodes = document.querySelectorAll("[data-reveal]");
    if (!nodes.length) return;

    var showFallback = function (el) { el.classList.add("is-in"); };

    if (!hasGsap) {
      if (!("IntersectionObserver" in window)) {
        Array.prototype.forEach.call(nodes, showFallback);
        return;
      }
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            showFallback(entry.target);
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
      Array.prototype.forEach.call(nodes, function (n) { io.observe(n); });
      return;
    }

    var groups = {};
    Array.prototype.forEach.call(nodes, function (el) {
      var variant = el.getAttribute("data-reveal") || "up";
      if (REVEAL_VARIANTS.indexOf(variant) === -1) variant = "up";
      var delay = parseFloat(el.getAttribute("data-reveal-delay") || "0");
      var from = {};
      if (variant === "up") { from.y = 34; }
      else if (variant === "left") { from.x = -34; }
      else if (variant === "scale") { from.scale = 0.94; }
      else if (variant === "clip") { from.y = 22; }
      else if (variant === "fade") { from.y = 12; }
      gsap.set(el, from);
      (groups[variant] = groups[variant] || []).push({ el: el, delay: delay, from: from, variant: variant });
    });

    Object.keys(groups).forEach(function (variant) {
      var items = groups[variant];
      items.forEach(function (item, i) {
        var to = { x: 0, y: 0, scale: 1 };
        if (variant === "clip") { to.y = 0; }

        gsap.to(item.el, {
          duration: variant === "clip" ? 1.1 : 0.9,
          delay: item.delay || (i % 6) * 0.07,
          ease: "power3.out",
          scrollTrigger: { trigger: item.el, start: "top 88%", once: true },
          onStart: function () { item.el.classList.add("is-in"); },
          onComplete: function () { gsap.set(item.el, { clearProps: "transform,opacity,clipPath" }); },
          ...to
        });
      });
    });
  }

  /* ---------- 4. 字符扰码（scramble / decode） ---------- */
  var GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@%&*+=<>[]{}/\\";
  function scrambleText(el) {
    var original = el.getAttribute("data-scramble") || el.textContent;
    if (!original) return;
    var chars = original.split("");
    var frame = 0;
    var timer = null;
    el.textContent = chars.map(function (c) {
      return c.trim() === "" ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }).join("");
    clearInterval(timer);
    timer = setInterval(function () {
      frame++;
      var settle = Math.min(chars.length, Math.ceil((frame / 18) * chars.length));
      el.textContent = chars.map(function (c, i) {
        if (c.trim() === "") return c;
        if (i < settle) return c;
        return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }).join("");
      if (settle >= chars.length) {
        clearInterval(timer);
        el.textContent = original;
      }
    }, 42);
  }

  function initScramble() {
    var nodes = document.querySelectorAll("[data-scramble]");
    if (!nodes.length) return;
    var run = function (el) {
      if (el.getAttribute("data-scramble-done") === "1") return;
      el.setAttribute("data-scramble-done", "1");
      scrambleText(el);
    };
    if (!("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(nodes, run);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.4 });
    Array.prototype.forEach.call(nodes, function (n) { io.observe(n); });
  }

  /* ---------- 5. 数字滚动 ---------- */
  function initCounters() {
    var nodes = document.querySelectorAll("[data-count]");
    if (!nodes.length) return;
    var run = function (el) {
      var to = parseFloat(el.getAttribute("data-count") || "0");
      var suffix = el.getAttribute("data-count-suffix") || "";
      var prefix = el.getAttribute("data-count-prefix") || "";
      var dur = parseFloat(el.getAttribute("data-count-duration") || "1.4");
      var decimals = parseInt(el.getAttribute("data-count-decimals") || "0", 10);
      if (isReduced() || !hasGsap) {
        el.textContent = prefix + to.toFixed(decimals) + suffix;
        return;
      }
      var obj = { v: 0 };
      gsap.to(obj, {
        v: to, duration: dur, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
        onUpdate: function () { el.textContent = prefix + obj.v.toFixed(decimals) + suffix; },
        onComplete: function () { el.textContent = prefix + to.toFixed(decimals) + suffix; }
      });
    };
    if (!("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(nodes, run);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.5 });
    Array.prototype.forEach.call(nodes, function (n) { io.observe(n); });
  }

  /* ---------- 6. 磁吸按钮 ---------- */
  function initMagnetic() {
    if (!isFine()) return;
    var nodes = document.querySelectorAll("[data-magnetic]");
    if (!nodes.length) return;
    var strength = 0.32;
    var reach = 82;
    Array.prototype.forEach.call(nodes, function (el) {
      var s = parseFloat(el.getAttribute("data-magnetic-strength") || String(strength));
      var inner = el.querySelector("[data-magnetic-inner]") || el.firstElementChild;
      var raf = null;
      var tx = 0, ty = 0;
      var apply = function () {
        el.style.transform = "translate3d(" + tx + "px," + ty + "px,0)";
        if (inner) inner.style.transform = "translate3d(" + tx * 0.55 + "px," + ty * 0.55 + "px,0)";
        raf = null;
      };
      var move = function (e) {
        var r = el.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        var inZone = Math.abs(dx) < r.width / 2 + reach && Math.abs(dy) < r.height / 2 + reach;
        if (!inZone) { tx = 0; ty = 0; }
        else { tx = dx * s; ty = dy * s; }
        if (!raf) raf = requestAnimationFrame(apply);
      };
      var reset = function () {
        tx = 0; ty = 0;
        if (!raf) raf = requestAnimationFrame(apply);
      };
      el.addEventListener("pointermove", move, { passive: true });
      el.addEventListener("pointerleave", reset);
      el.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "touch") {
          try { el.setPointerCapture(e.pointerId); } catch (err) {}
          var r = el.getBoundingClientRect();
          var dx = e.clientX - (r.left + r.width / 2);
          var dy = e.clientY - (r.top + r.height / 2);
          tx = dx * s * 0.5; ty = dy * s * 0.5;
          if (!raf) raf = requestAnimationFrame(apply);
        }
      });
      el.addEventListener("pointerup", reset);
      el.addEventListener("pointercancel", reset);
    });
  }

  /* ---------- 7. 聚光卡片（光标跟随的径向高光） ---------- */
  function initSpotlight() {
    if (!isFine()) return;
    var nodes = document.querySelectorAll("[data-spotlight]");
    Array.prototype.forEach.call(nodes, function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(2) + "%");
        el.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(2) + "%");
      }, { passive: true });
    });
  }

  /* ---------- 8. 指针视差倾斜 ---------- */
  function initTilt() {
    if (!isFine()) return;
    var nodes = document.querySelectorAll("[data-tilt]");
    Array.prototype.forEach.call(nodes, function (el) {
      var max = parseFloat(el.getAttribute("data-tilt") || "7");
      var persp = parseFloat(el.getAttribute("data-tilt-perspective") || "1100");
      var raf = null;
      var state = { rx: 0, ry: 0, gx: 50, gy: 50 };
      var apply = function () {
        el.style.transform = "perspective(" + persp + "px) rotateX(" + state.rx + "deg) rotateY(" + state.ry + "deg)";
        el.style.setProperty("--gx", state.gx + "%");
        el.style.setProperty("--gy", state.gy + "%");
        raf = null;
      };
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        state.ry = (px - 0.5) * max * 2;
        state.rx = (0.5 - py) * max * 2;
        state.gx = px * 100;
        state.gy = py * 100;
        if (!raf) raf = requestAnimationFrame(apply);
      }, { passive: true });
      el.addEventListener("pointerleave", function () {
        state.rx = 0; state.ry = 0; state.gx = 50; state.gy = 50;
        if (!raf) raf = requestAnimationFrame(apply);
      });
    });
  }

  /* ---------- 9. 自定义光标 ---------- */
  function initCursor() {
    if (!isFine()) return;
    if (!document.body.hasAttribute("data-cursor")) return;
    var dot = document.createElement("div");
    dot.className = "cursor-dot";
    dot.setAttribute("aria-hidden", "true");
    var ring = document.createElement("div");
    ring.className = "cursor-ring";
    ring.setAttribute("aria-hidden", "true");
    var label = document.createElement("span");
    label.className = "cursor-label";
    ring.appendChild(label);
    document.body.appendChild(dot);
    document.body.appendChild(ring);
    document.body.classList.add("has-custom-cursor");

    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var dx = mx, dy = my;
    var rx = mx, ry = my;
    var state = { label: "", active: false };
    var raf;

    var render = function () {
      dx += (mx - dx) * 0.22;
      dy += (my - dy) * 0.22;
      rx += (mx - rx) * 0.15;
      ry += (my - ry) * 0.15;
      dot.style.transform = "translate3d(" + dx + "px," + dy + "px,0)";
      ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
      ring.classList.toggle("is-active", state.active);
      label.textContent = state.label;
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    window.addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY;
      var hit = e.target.closest ? e.target.closest("[data-cursor-label],[data-cursor-text]") : null;
      if (hit) {
        state.active = true;
        state.label = hit.getAttribute("data-cursor-label") || hit.getAttribute("data-cursor-text") || "";
      } else {
        state.active = false;
        state.label = "";
      }
    }, { passive: true });

    document.addEventListener("pointerdown", function () { dot.classList.add("is-down"); ring.classList.add("is-down"); });
    document.addEventListener("pointerup", function () { dot.classList.remove("is-down"); ring.classList.remove("is-down"); });
  }

  /* ---------- 10. 跑马灯 ---------- */
  function initMarquee() {
    var nodes = document.querySelectorAll("[data-marquee]");
    Array.prototype.forEach.call(nodes, function (el) {
      var track = el.querySelector(".marquee-track") || el;
      var text = track.innerHTML;
      var copies = parseInt(el.getAttribute("data-marquee-copies") || "2", 10);
      for (var i = 0; i < copies; i++) {
        var clone = track.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        track.parentNode.appendChild(clone);
      }
      el.classList.add("is-running");
      void text;
    });
  }

  /* ---------- 11. 横向滚动区（pin + scrub） ---------- */
  function initHScroll() {
    var nodes = document.querySelectorAll("[data-hscroll]");
    if (!nodes.length) return;
    if (!hasGsap || isReduced()) {
      Array.prototype.forEach.call(nodes, function (el) { el.classList.add("no-pin"); });
      return;
    }
    var mm = gsap.matchMedia();
    mm.add("(min-width: 1001px)", function () {
      Array.prototype.slice.call(nodes).forEach(function (el) {
        var track = el.querySelector("[data-hscroll-track]");
        if (!track) return;
        var getDistance = function () { return track.scrollWidth - window.innerWidth + 80; };
        gsap.to(track, {
          x: function () { return -getDistance(); },
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: function () { return "+=" + getDistance(); },
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            anticipatePin: 1
          }
        });
      });
    });
  }

  /* ---------- 12. 纵向视差 ---------- */
  function initParallax() {
    var nodes = document.querySelectorAll("[data-parallax]");
    if (!nodes.length || !hasGsap || isReduced()) return;
    Array.prototype.slice.call(nodes).forEach(function (el) {
      var amount = parseFloat(el.getAttribute("data-parallax") || "60");
      gsap.fromTo(el, { yPercent: 0 }, {
        yPercent: amount / 10,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true }
      });
    });
  }

  /* ---------- 13. 阅读进度 + 章节高亮 ---------- */
  function initProgress() {
    var bar = document.querySelector("[data-progress]");
    if (bar && hasGsap && !isReduced()) {
      gsap.to(bar, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { trigger: document.documentElement, start: "top top", end: "bottom bottom", scrub: 0.25 }
      });
    } else if (bar) {
      var onScroll = function () {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var p = max > 0 ? window.pageYOffset / max : 0;
        bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
  }

  function initSpy() {
    var links = Array.prototype.slice.call(document.querySelectorAll("[data-spy]"));
    if (!links.length) return;
    var sections = links.map(function (l) {
      var id = l.getAttribute("href");
      return id && id.length > 1 ? document.querySelector(id) : null;
    });
    var setActive = function (index) {
      links.forEach(function (l, i) {
        l.classList.toggle("is-active", i === index);
        if (i === index) l.setAttribute("aria-current", "true");
        else l.removeAttribute("aria-current");
      });
    };
    if (hasGsap && !isReduced()) {
      sections.forEach(function (sec, i) {
        if (!sec) return;
        ScrollTrigger.create({
          trigger: sec,
          start: "top 45%",
          end: "bottom 45%",
          onToggle: function (self) { if (self.isActive) setActive(i); }
        });
      });
    } else {
      var spy = function () {
        var probe = window.innerHeight * 0.45;
        var current = 0;
        sections.forEach(function (sec, i) {
          if (!sec) return;
          var r = sec.getBoundingClientRect();
          if (r.top <= probe && r.bottom >= probe) current = i;
        });
        setActive(current);
      };
      window.addEventListener("scroll", spy, { passive: true });
      spy();
    }
  }

  /* ---------- 14. 视差贴纸 / 轻微漂浮 ---------- */
  function initFloat() {
    var nodes = document.querySelectorAll("[data-float]");
    if (!nodes.length || isReduced()) return;
    Array.prototype.slice.call(nodes).forEach(function (el, i) {
      var amp = parseFloat(el.getAttribute("data-float") || "10");
      if (hasGsap) {
        gsap.to(el, {
          y: amp, duration: 2.6 + i * 0.3,
          repeat: -1, yoyo: true, ease: "sine.inOut",
          delay: i * 0.25
        });
      } else {
        el.animate(
          [{ transform: "translateY(0px)" }, { transform: "translateY(" + (-amp) + "px)" }, { transform: "translateY(0px)" }],
          { duration: 3200 + i * 300, iterations: Infinity, easing: "ease-in-out" }
        );
      }
    });
  }

  /* ---------- 15. 视口进入时的首屏编排 ---------- */
  function initHeroChoreography() {
    var hero = document.querySelector("[data-hero]");
    if (!hero) return;
    var items = hero.querySelectorAll("[data-hero-item]");
    if (!items.length) return;
    if (isReduced() || !hasGsap) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add("is-in"); });
      return;
    }
    gsap.set(items, { y: 26 });
    gsap.to(items, {
      y: 0,
      duration: 1,
      stagger: 0.09,
      ease: "power3.out",
      delay: 0.15
    });
  }

  /* ---------- 启动 ---------- */
  function boot() {
    initLenis();
    initAnchors();
    initHeroChoreography();
    initReveal();
    initScramble();
    initCounters();
    initMagnetic();
    initSpotlight();
    initTilt();
    initCursor();
    initMarquee();
    initHScroll();
    initParallax();
    initProgress();
    initSpy();
    initFloat();
    if (hasGsap) {
      ScrollTrigger.refresh();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
      }
    }
    document.documentElement.classList.add("motion-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.HYMotion = {
    get lenis() { return lenis; },
    scrollTo: function (target, offset) {
      if (lenis) return lenis.scrollTo(target, { offset: offset == null ? -HEADER_OFFSET : offset });
      var el = typeof target === "string" ? document.querySelector(target) : target;
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - (offset == null ? HEADER_OFFSET : offset), behavior: isReduced() ? "auto" : "smooth" });
    },
    refresh: function () { if (hasGsap) ScrollTrigger.refresh(); }
  };
})();
