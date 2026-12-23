/* ═══════════════════════════════════════════════════════════
   ZHAI XIWEN — STAY CURIOUS | interactions
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const body = document.body;

  /* ───────── 1. 加载屏 ───────── */
  const loader = $('#loader');
  const loaderFill = $('#loaderFill');
  const loaderNum = $('#loaderNum');
  let lp = 0;
  const lt = setInterval(() => {
    lp += Math.random() * 15;
    if (lp > 92) lp = 92;
    loaderFill.style.width = lp + '%';
    loaderNum.textContent = String(Math.floor(lp)).padStart(2, '0');
  }, 80);
  let loaded = false;
  function finishLoad() {
    if (loaded) return;
    loaded = true;
    clearInterval(lt);
    loaderFill.style.width = '100%';
    loaderNum.textContent = '100';
    setTimeout(() => {
      loader.classList.add('out');
      body.classList.add('cursor-ready');
      setupReveals();
      // 首屏动画在加载屏展示期间已由 CSS 播完，此处不重置动画
      fireChapterAnim(0);
      // 终极保险：过渡结束后彻底移除加载屏，任何环境都不会卡住
      setTimeout(() => { loader.style.display = 'none'; }, 1200);
    }, 360);
  }
  // 直接用定时器驱动，不依赖 load / fonts.ready（某些环境不触发）
  setTimeout(finishLoad, 1800);

  /* ───────── 2. 光标 ───────── */
  const dot = $('#cursorDot');
  const ring = $('#cursorRing');
  const label = $('#cursorLabel');
  let mx = -100, my = -100, rx = -100, ry = -100;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px'; dot.style.top = my + 'px';
  });
  (function loop() {
    rx += (mx - rx) * 0.14; ry += (my - ry) * 0.14;
    ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    requestAnimationFrame(loop);
  })();
  const labels = { view: 'VIEW', link: 'OPEN', read: 'READ' };
  $$('[data-cursor]').forEach(el => {
    const t = el.dataset.cursor;
    el.addEventListener('mouseenter', () => { body.classList.add('cursor-' + t); label.textContent = labels[t] || ''; });
    el.addEventListener('mouseleave', () => { body.classList.remove('cursor-' + t); label.textContent = ''; });
  });

  /* ───────── 3. 背景 Canvas ───────── */
  const canvas = $('#bgCanvas');
  const ctx = canvas.getContext('2d');
  let cw = 0, chh = 0;
  const particles = [];
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = window.innerWidth; chh = window.innerHeight;
    canvas.width = cw * dpr; canvas.height = chh * dpr;
    canvas.style.width = cw + 'px'; canvas.style.height = chh + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  for (let i = 0; i < 40; i++) {
    particles.push({
      x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight,
      r: Math.random() * 1.3 + 0.3,
      vx: (Math.random() - 0.5) * 0.16, vy: (Math.random() - 0.5) * 0.16,
      a: Math.random() * 0.22 + 0.05
    });
  }
  let lightTheme = false;
  let tick = 0;
  function drawBg() {
    tick++;
    ctx.clearRect(0, 0, cw, chh);
    const lineC = lightTheme ? 'rgba(23,22,20,0.035)' : 'rgba(244,241,234,0.035)';
    ctx.strokeStyle = lineC; ctx.lineWidth = 1;
    const gap = 92, drift = (tick * 0.05) % gap;
    for (let x = -gap + drift; x < cw; x += gap) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, chh); ctx.stroke(); }
    for (let y = -gap + drift; y < chh; y += gap) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke(); }
    const glow = ctx.createRadialGradient(mx, my, 0, mx, my, 240);
    glow.addColorStop(0, lightTheme ? 'rgba(232,69,44,0.05)' : 'rgba(232,69,44,0.055)');
    glow.addColorStop(1, 'rgba(232,69,44,0)');
    ctx.fillStyle = glow; ctx.fillRect(mx - 240, my - 240, 480, 480);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -5) p.x = cw + 5; if (p.x > cw + 5) p.x = -5;
      if (p.y < -5) p.y = chh + 5; if (p.y > chh + 5) p.y = -5;
      const pulse = 0.7 + Math.sin(tick * 0.012 + p.x) * 0.3;
      ctx.fillStyle = 'rgba(232,69,44,' + (p.a * pulse) + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    requestAnimationFrame(drawBg);
  }
  drawBg();

  /* ───────── 4. 章节翻页 ───────── */
  const chapters = $$('.chapter');
  const sideItems = $$('.side-item');
  const progressFill = $('#chProgressFill');
  let current = 0, locked = false;

  function goTo(idx) {
    idx = Math.max(0, Math.min(chapters.length - 1, idx));
    if (idx === current || locked || overlayOpen) return;
    locked = true;
    chapters[current].classList.remove('active');
    current = idx;
    const ch = chapters[current];
    ch.classList.add('active');
    replayAnim(ch);
    // 主题切换
    lightTheme = ch.dataset.theme === 'light';
    body.classList.toggle('theme-light', lightTheme);
    sideItems.forEach((n, i) => n.classList.toggle('active', i === idx));
    progressFill.style.height = ((idx + 1) / chapters.length * 100) + '%';
    fireChapterAnim(idx);
    setTimeout(() => { locked = false; }, 720);
  }
  $$('[data-goto]').forEach(el => el.addEventListener('click', e => {
    e.preventDefault(); goTo(parseInt(el.dataset.goto, 10));
  }));

  window.addEventListener('wheel', e => {
    if (overlayOpen || locked) return;
    if (Math.abs(e.deltaY) < 18) return;
    // 浅色章节内可滚动时，先允许内部滚动
    const inner = $('.ch-inner', chapters[current]);
    if (inner && inner.scrollHeight > inner.clientHeight + 10) {
      const atTop = inner.scrollTop <= 0;
      const atBottom = inner.scrollTop + inner.clientHeight >= inner.scrollHeight - 2;
      if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) return;
    }
    goTo(current + (e.deltaY > 0 ? 1 : -1));
  }, { passive: true });

  let touchY0 = 0;
  window.addEventListener('touchstart', e => { touchY0 = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchend', e => {
    if (overlayOpen) return;
    const dy = touchY0 - e.changedTouches[0].clientY;
    if (Math.abs(dy) > 90) goTo(current + (dy > 0 ? 1 : -1));
  }, { passive: true });

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlayOpen) { closeOverlay(); return; }
    if (overlayOpen) return;
    if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
      if (e.key === ' ' && /^(BUTTON|A)$/.test(document.activeElement.tagName)) return;
      e.preventDefault(); goTo(current + 1);
    }
    if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); goTo(current - 1); }
    if (e.key === 'Home') { e.preventDefault(); goTo(0); }
    if (e.key === 'End') { e.preventDefault(); goTo(chapters.length - 1); }
  });

  /* ───────── 5. 入场动画 ───────── */
  function setupReveals() {
    chapters.forEach(ch => {
      $$('.reveal', ch).forEach((el, i) => el.style.setProperty('--d', (0.1 + i * 0.08) + 's'));
    });
  }
  function replayAnim(ch) {
    $$('.reveal, .hero-line>span', ch).forEach(el => {
      el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    });
  }
  function fireChapterAnim(idx) {
    const ch = chapters[idx];
    if (idx === 1 && !ch.dataset.counted) {
      ch.dataset.counted = '1';
      $$('[data-count]', ch).forEach((el, i) => {
        const target = parseInt(el.dataset.count, 10);
        let n = 0;
        setTimeout(() => {
          const step = () => { n++; el.textContent = n; if (n < target) setTimeout(step, 120); };
          step();
        }, 420 + i * 110);
      });
    }
  }

  /* ───────── 6. 数据 ───────── */
  const fields = [
    { name:'信息安全', en:'Information Security', level:75,
      text:['我的专业方向，也是我理解世界底层逻辑的方式。从密码学基础到网络攻防实操，我习惯把问题拆到最细的那一层，再看它如何重新组合。',
            '课堂之外，我会关注系统安全与 Web 安全的实际案例。对我而言，安全不是一串冷冰冰的术语，而是一种「多问一步为什么」的思维方式。'],
      tags:['密码学基础','网络攻防','系统安全','Web 安全'] },
    { name:'前端开发', en:'Frontend Development', level:80,
      text:['HTML / CSS / JavaScript 是我把想法变成现实的工具。比起框架本身，我更在意一个页面被打开那一瞬间给人的感受——节奏、留白、光和细节。',
            '从最早的课程作业到这个网站，我一直在练习用代码还原设计、用交互讲一个小故事。'],
      tags:['HTML / CSS','JavaScript','交互设计','视觉还原'] },
    { name:'摄影', en:'Photography', level:65,
      text:['不追求器材，只在意光线和那一瞬间的情绪。黄昏的操场、图书馆的午后、街角一束刚好落在墙上的光——这些是我最常按下快门的理由。',
            '摄影教会我观察。当你开始留意取景框里的构图，世界突然到处都是值得记录的小细节。'],
      tags:['风光','人文','街头','日常记录'] },
    { name:'竞技游戏', en:'Competitive Gaming', level:85,
      text:['战术、反应与团队协作，游戏是另一所让我着迷的课堂。一局游戏里每一次决策都有代价，这种即时反馈的紧张感非常迷人。',
            '我喜欢的不是赢本身，而是和队友一起把混乱的局面理出头绪的那个过程。'],
      tags:['战术射击','团队协作','反应速度','策略博弈'] },
    { name:'旅行', en:'Travel & Exploration', level:60,
      text:['去没去过的地方，看没看过的天空。旅行对我来说不是打卡，而是把自己放进一个完全不同的语境里，重新感受日常的稀缺。',
            '每次回来，看世界的角度都会悄悄变一点。'],
      tags:['城市漫游','自然风光','文化体验','路上观察'] },
    { name:'阅读', en:'Technical Reading', level:70,
      text:['技术书单和思想著作，是我给自己的长期投资。专业书让我扎实，非虚构让我看见技术之外的世界。',
            '我习惯在书页上写很多批注——那些当时不太懂、后来突然想通的句子，往往最珍贵。'],
      tags:['技术书籍','计算机思维','非虚构','长期阅读'] }
  ];
  const notes = [
    { title:'在终端里看见光', date:'2026.06.18',
      body:['第一次写出一个完整能跑的程序时，我盯着屏幕看了很久。那不是什么复杂的东西，甚至只是课本上的一个小练习，但当输出窗口真的打印出我预期的那一行字，我心里有什么东西轻轻亮了一下。',
            '后来我才知道，那种感觉叫「把想法变成现实」。代码不是冷冰冰的字符，它更像一种极其诚实的手艺——你写下的每一个字都会被认真执行。',
            '这也是我为什么一直对新技术保持好奇。每一次新的尝试，都是一次重新看见那束光的机会。'] },
    { title:'黄昏操场的十分钟', date:'2026.05.02',
      body:['那天傍晚从教学楼出来，本来只是想早点回宿舍。走到操场边上时，天突然变成一种说不出的金色，我停下来看了大概十分钟。',
            '手机拍出来的照片当然比不上眼睛看到的，但那十分钟被留下来了。我开始意识到，日常里最动人的东西往往不需要刻意寻找——它只是需要你愿意停一下。',
            '后来我把那张照片放在了网站的封面。每次打开，都会想起那个什么都没做的傍晚。'] },
    { title:'为什么我们痴迷游戏', date:'2026.03.14',
      body:['游戏最迷人的地方，也许是它把「选择」变成了一件可以亲身经历的事。在小说里你读到角色的抉择，在游戏里，那个抉择是你自己按下的。',
            '这种投入感很真实。你会为一个虚拟角色的命运认真思考，会因为一次判断失误反复重来。',
            '我想，我们痴迷的不是逃避现实，而是在另一个规则清晰的世界里，体验一种被认真对待的参与感。'] }
  ];
  const works = [
    { img:'img/dusk.jpg', title:'黄昏操场', en:'Dusk on Campus', num:'01 / LANDSCAPE',
      text:'篮球场上的金色时刻。太阳落到楼群后面，云被烧成一种很温柔的橘色，场上的人还在奔跑。那天我只是恰好抬头，恰好带了手机。' },
    { img:'img/code.jpg', title:'机房时刻', en:'Terminal Hours', num:'02 / CODE',
      text:'实训课上的屏幕，左边是密密麻麻的代码，右边是刚跑出来的结果。这是最普通的一堂课，却也是我最喜欢的状态——一个问题，一行一行地解决掉。' },
    { img:'img/game.jpg', title:'战术仓库', en:'Loadout', num:'03 / GAME',
      text:'游戏里的装备界面，藏着一个关于选择与策略的小世界。每一件装备、每一次搭配，都是一次微型决策。' },
    { img:'img/library.png', title:'安静书架', en:'Quiet Stacks', num:'04 / READING',
      text:'图书馆的午后，书架之间的光很安静。阳光落在地板上，空气里有一点纸的味道。这种时刻不需要做任何事，只要待着就已经很好。' }
  ];

  /* ───────── 7. 详情弹层 ───────── */
  const overlay = $('#overlay');
  const overlayContent = $('#overlayContent');
  let overlayOpen = false;
  function openOverlay(html) {
    overlayContent.innerHTML = html;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    overlayOpen = true;
    $('#overlayPanel').scrollTop = 0;
    void overlayContent.offsetWidth;
  }
  function closeOverlay() {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    overlayOpen = false;
  }
  $$('.field-row').forEach((el, i) => el.addEventListener('click', () => {
    const f = fields[i];
    openOverlay(
      '<span class="ov-index">DISCIPLINE / 0' + (i + 1) + '</span>' +
      '<h2 class="ov-title">' + f.name + '</h2>' +
      '<div class="ov-en">' + f.en + '</div>' +
      f.text.map(p => '<p class="ov-text">' + p + '</p>').join('') +
      '<div class="ov-meter"><div class="ov-meter-head"><span>LEVEL</span><span>' + f.level + '%</span></div>' +
      '<div class="ov-meter-bar"><i style="--w:' + f.level + '%"></i></div></div>' +
      '<div class="ov-tags">' + f.tags.map(t => '<span>' + t + '</span>').join('') + '</div>'
    );
  }));
  $$('.work-card').forEach((el, i) => el.addEventListener('click', () => {
    const w = works[i];
    openOverlay(
      '<span class="ov-index">' + w.num + '</span>' +
      '<h2 class="ov-title">' + w.title + '</h2>' +
      '<div class="ov-en">' + w.en + '</div>' +
      '<img class="ov-img" src="' + w.img + '" alt="' + w.title + '">' +
      '<p class="ov-text">' + w.text + '</p>' +
      '<div class="ov-divider"></div>' +
      '<span class="ov-index">CIPHERFRAME ARCHIVE · ZHAI XIWEN</span>'
    );
  }));
  $$('.note-row').forEach((el, i) => el.addEventListener('click', () => {
    const n = notes[i];
    openOverlay(
      '<span class="ov-index">' + n.date + ' / JOURNAL</span>' +
      '<h2 class="ov-title">' + n.title + '</h2>' +
      '<div class="ov-en">Notes &amp; Thoughts</div>' +
      '<div class="ov-divider"></div>' +
      n.body.map(p => '<p class="ov-text">' + p + '</p>').join('')
    );
  }));
  $$('[data-close]').forEach(el => el.addEventListener('click', closeOverlay));

  /* ───────── 8. 复制邮箱 ───────── */
  const toast = $('#toast');
  let toastTimer;
  $('#copyEmail').addEventListener('click', async () => {
    const email = '3279688107@qq.com';
    try { await navigator.clipboard.writeText(email); toast.textContent = '邮箱已复制到剪贴板'; }
    catch (err) {
      const ta = document.createElement('textarea');
      ta.value = email; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast.textContent = '邮箱已复制到剪贴板'; }
      catch (e) { toast.textContent = '复制失败，请手动选择邮箱'; }
      document.body.removeChild(ta);
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  });

  /* ───────── 9. 初始化 ───────── */
  progressFill.style.height = (1 / chapters.length * 100) + '%';
  setupReveals();
})();
