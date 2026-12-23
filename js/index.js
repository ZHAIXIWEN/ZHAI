/* ============================================================
   山河行记 · 首页专属交互脚本（index.js）——仅服务于 index.html，不与其他页面共用
   1 滚动入场 / 2 导航状态 / 3 当前页高亮 / 4 移动端菜单
   5 数字计数 / 6 锚点平滑滚动 / 7 首屏视差 / 8 页脚年份
   9 回到顶部
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. 滚动入场 ---------- */
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("show");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    revealItems.forEach(function (el) { io.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add("show"); });
  }

  /* ---------- 2. 导航滚动状态 ---------- */
  var nav = document.getElementById("nav");
  function onScrollNav() {
    if (!nav) return;
    nav.classList.toggle("scrolled", window.scrollY > 40);
  }
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  /* ---------- 3. 当前页高亮 ---------- */
  var page = document.body.getAttribute("data-page") || "";
  var navAnchors = document.querySelectorAll(".nav-links a");
  function setActive(key) {
    navAnchors.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-nav") === key);
    });
  }
  if (page) setActive(page);

  /* 首页：滚动到「关于本站」区块时高亮对应导航项 */
  var aboutSection = document.getElementById("about");
  if (page === "index" && aboutSection && "IntersectionObserver" in window) {
    var aboutObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        setActive(entry.isIntersecting ? "about" : "index");
      });
    }, { threshold: 0, rootMargin: "-30% 0px -60% 0px" });
    aboutObserver.observe(aboutSection);
  }

  /* ---------- 4. 移动端导航菜单 ---------- */
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("click", function (e) {
      if (!links.classList.contains("open")) return;
      if (!links.contains(e.target) && !toggle.contains(e.target)) {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- 5. 数字滚动计数 ---------- */
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-target"), 10) || 0;
    if (reduceMotion) { el.textContent = String(target); return; }
    var duration = 1300, start = performance.now();
    function frame(now) {
      var t = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  var counters = document.querySelectorAll(".counter");
  if ("IntersectionObserver" in window) {
    var statObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          statObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { statObserver.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- 6. 锚点平滑滚动（仅处理本页 # 链接） ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var offset = (nav ? nav.offsetHeight : 76) - 8;
      var top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: top < 0 ? 0 : top, behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  /* ---------- 7. 首屏轻微视差 ---------- */
  var heroMedia = document.getElementById("heroMedia");
  if (heroMedia && !reduceMotion) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, window.innerHeight);
        heroMedia.style.transform = "translate3d(0," + (y * 0.16).toFixed(1) + "px,0)";
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- 8. 页脚年份 ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- 9. 回到顶部 ---------- */
  var toTop = document.getElementById("toTop");
  if (toTop) {
    window.addEventListener("scroll", function () {
      toTop.classList.toggle("show", window.scrollY > 420);
    }, { passive: true });
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }
})();
