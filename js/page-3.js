/* ============================================================
   page-3.js · 第 03 页「湖海」专属交互脚本
   仅服务于 page-3.html，不与其他页面共用（首页见 index.js）
   1 滚动入场 / 2 导航状态 / 3 当前页高亮 / 4 移动端菜单
   5 阅读进度条 / 6 沿途取水大图弹层 / 7 页脚年份 / 8 回到顶部
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = document.getElementById("nav");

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
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    revealItems.forEach(function (el) { io.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add("show"); });
  }

  /* ---------- 2. 导航状态（滚动后加深底色与投影） ---------- */
  function onScrollNav() {
    if (!nav) return;
    nav.classList.toggle("scrolled", window.scrollY > 40);
  }

  /* ---------- 3. 当前页高亮 ---------- */
  var page = document.body.getAttribute("data-page") || "";
  if (page) {
    document.querySelectorAll(".nav-links a").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-nav") === page);
    });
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

  /* ---------- 5. 阅读进度条 ---------- */
  var progressBar = document.getElementById("progressBar");
  function updateProgress() {
    if (!progressBar) return;
    var total = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = total > 0 ? (window.scrollY / total) * 100 : 0;
    progressBar.style.width = (ratio < 0 ? 0 : ratio > 100 ? 100 : ratio).toFixed(2) + "%";
  }

  /* ---------- 6. 沿途取水：点击看大图 ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll(".water-item"));
  var box = null, boxImg = null, boxCap = null, current = 0, lastFocus = null;

  function buildLightbox() {
    box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "风景大图预览");

    box.innerHTML =
      '<button class="lb-btn lb-prev" type="button" aria-label="上一张">←</button>' +
      '<button class="lb-btn lb-next" type="button" aria-label="下一张">→</button>' +
      '<button class="lb-btn lb-close" type="button" aria-label="关闭预览">✕</button>' +
      "<figure><img alt=\"\"><figcaption></figcaption></figure>";

    document.body.appendChild(box);

    boxImg = box.querySelector("img");
    boxCap = box.querySelector("figcaption");

    box.querySelector(".lb-close").addEventListener("click", closeLightbox);
    box.querySelector(".lb-prev").addEventListener("click", function () { step(-1); });
    box.querySelector(".lb-next").addEventListener("click", function () { step(1); });

    /* 点空白背景关闭 */
    box.addEventListener("click", function (e) {
      if (e.target === box) closeLightbox();
    });
  }

  function render() {
    var item = items[current];
    if (!item) return;
    var source = item.getAttribute("data-full");
    var caption = item.getAttribute("data-cap") || "";
    var inner = item.querySelector("img");

    boxImg.src = source;
    boxImg.alt = inner ? inner.alt : caption;
    boxCap.textContent = caption;
  }

  function openLightbox(index) {
    if (!box) buildLightbox();
    current = index;
    lastFocus = document.activeElement;
    render();
    box.classList.add("open");
    document.body.style.overflow = "hidden";
    box.querySelector(".lb-close").focus();
  }

  function closeLightbox() {
    if (!box) return;
    box.classList.remove("open");
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function step(dir) {
    if (!items.length) return;
    current = (current + dir + items.length) % items.length;
    render();
  }

  items.forEach(function (item, index) {
    item.addEventListener("click", function () { openLightbox(index); });
  });

  document.addEventListener("keydown", function (e) {
    if (!box || !box.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  /* ---------- 7. 页脚年份 ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- 8. 回到顶部 ---------- */
  var toTop = document.getElementById("toTop");
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* 滚动相关合并成一个监听，避免重复绑定 */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      onScrollNav();
      updateProgress();
      if (toTop) toTop.classList.toggle("show", window.scrollY > 420);
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", updateProgress);
  onScrollNav();
  updateProgress();
})();
