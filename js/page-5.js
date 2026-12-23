/* ============================================================
   page-5.js · 城郭篇专属交互（第 05 位组员）
   仅服务于 page-5.html，不与其他页面共用。
   1 滚动入场 / 2 导航状态与当前页高亮 / 3 移动端菜单
   4 阅读进度条 / 5 护城河横幅视差 / 6 锚点平滑滚动
   7 页脚年份 / 8 回到顶部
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
    }, { threshold: 0, rootMargin: "0px 0px -60px 0px" });
    revealItems.forEach(function (el) { io.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add("show"); });
  }

  /* ---------- 2. 导航状态与当前页高亮 ---------- */
  var nav = document.getElementById("nav");
  function onScrollNav() {
    if (!nav) return;
    nav.classList.toggle("scrolled", window.scrollY > 40);
  }
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  var page = document.body.getAttribute("data-page") || "";
  document.querySelectorAll(".nav-links a").forEach(function (a) {
    a.classList.toggle("active", a.getAttribute("data-nav") === page);
  });

  /* ---------- 3. 移动端导航菜单 ---------- */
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

  /* ---------- 4. 阅读进度条 ---------- */
  var readBar = document.getElementById("readBar");
  var bandMedia = document.getElementById("bandMedia");

  function onScrollEffects() {
    if (readBar) {
      var docH = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docH > 0 ? (window.scrollY / docH) * 100 : 0;
      readBar.style.width = (pct > 100 ? 100 : pct).toFixed(2) + "%";
    }

    /* ---------- 5. 护城河横幅轻微视差 ---------- */
    if (bandMedia && !reduceMotion) {
      var rect = bandMedia.parentNode.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        var progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
        var shift = (progress - 0.5) * 60;
        bandMedia.style.transform = "translate3d(0," + shift.toFixed(1) + "px,0)";
      }
    }
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      onScrollEffects();
      ticking = false;
    });
  }, { passive: true });
  window.addEventListener("resize", onScrollEffects);
  onScrollEffects();

  /* ---------- 6. 锚点平滑滚动（仅本页 # 链接） ---------- */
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

  /* ---------- 7. 页脚年份 ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- 8. 回到顶部 ---------- */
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
