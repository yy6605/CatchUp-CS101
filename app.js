(() => {
  'use strict';

  const categories = [
    { id: 'all', label: '全部指南', icon: 'grid', color: '#0d00b2', bg: '#edf0ff' },
    { id: 'foundations', label: '计算基础', icon: 'code', color: '#8000c4', bg: '#f0dff5' },
    { id: 'logic', label: '逻辑思维', icon: 'logic', color: '#a63208', bg: '#fff0e5' },
    { id: 'algorithms', label: '算法思维', icon: 'route', color: '#0d00b2', bg: '#edf0ff' },
    { id: 'systems', label: '系统思维', icon: 'chip', color: '#8000c4', bg: '#f0dff5' },
    { id: 'networks', label: '网络思维', icon: 'globe', color: '#0d00b2', bg: '#dff0fa' }
  ];
  const categoriesById = new Map(categories.map(category => [category.id, category]));
  const guides = (Array.isArray(window.GUIDES) ? window.GUIDES : []).filter(guide => guide && guide.id);
  const main = document.getElementById('main');
  const search = document.getElementById('search');
  const nav = document.getElementById('category-nav');
  const sidebar = document.getElementById('sidebar');
  const shade = document.getElementById('sidebar-shade');
  const menuToggle = document.getElementById('menu-toggle');
  const mobile = matchMedia('(max-width: 700px)');
  // Directory URL and explicit index.html are the same site entry on GitHub Pages.
  const sessionKey = 'catchup-guide-v2:' + location.pathname.replace(/index\.html$/, '');
  let query = '';
  let view = 'grid';
  let activeEntry;
  let restoring = false;
  let restoreToken = 0;
  let toastTimer;
  let stopToc = () => {};

  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const categoryFor = id => categoriesById.get(id) || categories[0];
  const catStyle = category => `--cat-color:${category.color};--cat-bg:${category.bg}`;
  const list = value => Array.isArray(value) ? value : [];
  const canonicalHash = hash => !hash || hash === '#' ? '' : hash;
  const validHash = hash => typeof hash === 'string' && (hash === '' || hash === '#about' || /^#guide\/[^#\s]{1,200}$/.test(hash) || /^#category\/(all|foundations|logic|algorithms|systems|networks)$/.test(hash));

  function route(hash = location.hash) {
    const value = canonicalHash(hash).slice(1);
    if (value.startsWith('guide/')) return { page: 'guide', id: value.slice(6) };
    if (value === 'about') return { page: 'about' };
    if (value.startsWith('category/')) return { page: 'home', category: categoryFor(value.slice(9)).id };
    return { page: 'home', category: 'all' };
  }

  // Navigation state lives in browser history and best-effort sessionStorage, not on a server.
  function cleanEntry(value, expectedHash) {
    if (!value || value.catchup !== 2 || !validHash(value.hash)) return null;
    if (expectedHash !== undefined && value.hash !== canonicalHash(expectedHash)) return null;
    const result = {
      catchup: 2,
      hash: value.hash,
      query: typeof value.query === 'string' ? value.query.slice(0, 1000) : '',
      view: value.view === 'list' ? 'list' : 'grid',
      y: Number.isFinite(value.y) ? Math.max(0, Math.min(value.y, 10000000)) : 0,
      backViaHistory: value.backViaHistory === true
    };
    if (value.returnList && validHash(value.returnList.hash) && route(value.returnList.hash).page === 'home') {
      result.returnList = {
        hash: value.returnList.hash,
        query: typeof value.returnList.query === 'string' ? value.returnList.query.slice(0, 1000) : '',
        view: value.returnList.view === 'list' ? 'list' : 'grid',
        y: Number.isFinite(value.returnList.y) ? Math.max(0, value.returnList.y) : 0
      };
    }
    return result;
  }

  let lastStored = '';
  // force=true 用于 pagehide 等「必须落盘」的时机；平时滚动只在状态真的变化时写入。
  function saveEntry(force = false) {
    if (!activeEntry) return;
    const nextY = restoring ? activeEntry.y : Math.round(scrollY);
    const changed = force || activeEntry.query !== query || activeEntry.view !== view || activeEntry.y !== nextY;
    activeEntry.query = query;
    activeEntry.view = view;
    activeEntry.y = nextY;
    if (!changed) return;
    if (canonicalHash(location.hash) === activeEntry.hash) {
      try { history.replaceState(activeEntry, '', location.href); } catch { /* file:// restrictions */ }
    }
    const serialized = JSON.stringify(activeEntry);
    if (serialized !== lastStored) {
      lastStored = serialized;
      try { sessionStorage.setItem(sessionKey, serialized); } catch { /* optional */ }
    }
  }

  function activate(entry, focusMain = true) {
    stopToc();
    activeEntry = entry;
    query = entry.query;
    view = entry.view;
    search.value = query;
    restoring = true;
    const token = ++restoreToken;
    const state = route(entry.hash);
    if (state.page === 'guide') renderGuide(state.id);
    else if (state.page === 'about') renderAbout();
    else renderHome(state.category);
    closeMenu();
    if (focusMain) main.focus({ preventScroll: true });
    // Disable native restoration: both internal return and browser Back use the same saved state.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (token !== restoreToken) return;
      window.scrollTo({ top: entry.y, behavior: 'instant' });
      restoring = false;
      saveEntry();
    }));
  }

  function navigate(hash, options = {}) {
    if (!options.skipSave) saveEntry();
    hash = canonicalHash(hash);
    const previous = activeEntry;
    const next = {
      catchup: 2, hash, query, view, y: 0, backViaHistory: false,
      ...options.entry
    };
    if (!options.entry && route(hash).page === 'guide') {
      if (previous && route(previous.hash).page === 'home') {
        next.returnList = { hash: previous.hash, query, view, y: previous.y };
        next.backViaHistory = !options.replace;
      } else if (previous?.returnList) next.returnList = previous.returnList;
    }
    const url = location.pathname + location.search + hash;
    if (options.replace) history.replaceState(next, '', url);
    else history.pushState(next, '', url);
    activate(next, options.focusMain !== false);
  }

  function practiceHref(category = 'all', returnHash = canonicalHash(location.hash)) {
    const params = new URLSearchParams();
    if (category !== 'all') params.set('category', category);
    if (returnHash) params.set('returnTo', returnHash);
    return 'practice.html' + (params.toString() ? '?' + params.toString() : '');
  }

  const counts = new Map(categories.map(category => [
    category.id, category.id === 'all' ? guides.length : guides.filter(guide => guide.category === category.id).length
  ]));
  const count = id => counts.get(id) ?? 0;
  const searchIndex = new Map(guides.map(guide => [guide.id, [
    guide.title, guide.description, categoryFor(guide.category).label, ...list(guide.tags),
    ...list(guide.sections).flatMap(section => [section.title, ...list(section.paragraphs), ...list(section.bullets), section.example || ''])
  ].join(' ').toLocaleLowerCase()]));

  function updateNav(categoryId) {
    nav.innerHTML = categories.map(category => {
      const active = category.id === categoryId;
      return `<a class="nav-item ${active ? 'active' : ''}" href="${category.id === 'all' ? '#' : '#category/' + category.id}" ${active ? 'aria-current="page"' : ''}>${icon(category.icon)}<span>${category.label}</span><span class="nav-count">${count(category.id)}</span></a>`;
    }).join('');
    document.querySelector('[data-practice-link]').href = practiceHref(categoryId || 'all');
  }

  function card(guide) {
    const category = categoryFor(guide.category);
    return `<a class="guide-card" href="#guide/${encodeURIComponent(guide.id)}" style="${catStyle(category)}"><div class="card-top"><span class="category-icon">${icon(category.icon)}</span><span class="category-text">${category.label}</span><span class="level-pill">${esc(guide.level)}</span></div><h3>${esc(guide.title)}</h3><p>${esc(guide.description)}</p><div class="card-tags">${list(guide.tags).map(tag => `<span>${esc(tag)}</span>`).join('')}</div><div class="card-bottom"><span>${icon('clock')}约 ${esc(guide.minutes)} 分钟阅读</span>${icon('arrow')}</div></a>`;
  }

  function renderResults(category) {
    const needle = query.trim().toLocaleLowerCase();
    const results = guides.filter(guide => (category === 'all' || guide.category === category) && (!needle || searchIndex.get(guide.id).includes(needle)));
    document.getElementById('result-description').textContent = needle
      ? `找到 ${results.length} 篇相关指南 · 搜索“${query.trim()}”`
      : `从你感兴趣的概念开始，不必按顺序读。共 ${results.length} 篇`;
    document.getElementById('guide-results').innerHTML = results.length ? results.map(card).join('')
      : `<div class="empty-state">${icon('search')}<h3>暂时没找到这个概念</h3><p>试试“网页”“二进制”或“逻辑”，也可以清空搜索。</p><button class="text-button" id="clear-search">清空搜索</button></div>`;
  }

  function renderHome(categoryId) {
    const category = categoryFor(categoryId);
    updateNav(categoryId);
    document.title = `${category.label} · CatchUp CS101`;
    document.getElementById('breadcrumb-current').textContent = category.label;
    const first = guides.find(guide => categoryId === 'all' || guide.category === categoryId);
    const chips = categories.map(cat => `<a class="filter-chip ${cat.id === categoryId ? 'active' : ''}" ${cat.id === categoryId ? 'aria-current="page"' : ''} href="${cat.id === 'all' ? '#' : '#category/' + cat.id}">${cat.id === 'all' ? '全部' : cat.label}<span>${count(cat.id)}</span></a>`).join('');
    main.innerHTML = `
      <section class="hero">
        <div class="hero-copy"><div class="eyebrow">READ IT. TRY IT. GET IT.</div>
          <h1>把抽象概念，<br>讲成<em>听得懂的话。</em></h1>
          <p>先换个角度读懂，再用一道练习想明白。<br>一份来自同学视角的 CS101 学习空间。</p>
          <div class="hero-bottom"><a class="primary-button" href="${first ? '#guide/' + encodeURIComponent(first.id) : '#about'}">开始阅读 ${icon('arrow')}</a><a class="secondary-button" href="${practiceHref(categoryId)}">去做练习 ${icon('check')}</a></div>
        </div>
        <div class="hero-art" aria-hidden="true"><div class="art-orbit"></div><div class="art-card art-input"><small>01 / UNDERSTAND</small><strong>先读懂。</strong><span class="art-caption">概念 → 例子 → 换个角度</span></div><div class="art-plus">↳</div><div class="art-card art-output"><small>02 / PUT IT TO WORK</small><strong>再试一题。</strong><span class="art-caption">不只选对，更能说清理由</span></div><span class="art-star">✳</span></div>
      </section>
      <div class="intro-strip"><p><strong>不用一次弄懂所有知识。</strong> 找到你现在需要的那一篇就好。</p><div class="tiny-stats"><span><b>${String(guides.length).padStart(2, '0')}</b>篇示例指南</span><span><b>${String(categories.length - 1).padStart(2, '0')}</b>个学习主题</span></div></div>
      <section aria-label="学习指南"><div class="section-heading"><div><div class="section-kicker">EXPLORE THE GUIDES</div><h2>${categoryId === 'all' ? '慢慢学，也能想明白' : category.label + '，一点点拆开看'}</h2><p id="result-description" role="status" aria-live="polite"></p></div><div class="view-switch" role="group" aria-label="显示方式"><button data-view="grid" class="${view === 'grid' ? 'active' : ''}" aria-label="卡片视图" aria-pressed="${view === 'grid'}">${icon('grid')}</button><button data-view="list" class="${view === 'list' ? 'active' : ''}" aria-label="列表视图" aria-pressed="${view === 'list'}">${icon('list')}</button></div></div><div class="filter-row" role="group" aria-label="按学习主题筛选">${chips}</div><div class="guides-grid ${view === 'list' ? 'list-view' : ''}" id="guide-results"></div></section>
      <div class="bottom-note">${icon('book')}<p><strong>内容说明</strong>　指南与练习均为通用概念示例，尚未按本校讲义逐篇审核，不代表官方教材或标准答案。</p><a href="#about">关于内容 ↗</a></div>`;
    renderResults(categoryId);
  }

  function watchSections() {
    const links = Array.from(main.querySelectorAll('[data-section]'));
    const sections = links.map(link => document.getElementById(link.dataset.section));
    if (!sections.length) return;
    let queued = false;
    function highlight() {
      queued = false;
      if (!sections[0].isConnected) return;
      const offset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h')) + 45;
      let current = sections[0];
      for (const section of sections) if (section.getBoundingClientRect().top <= offset) current = section;
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) current = sections.at(-1);
      links.forEach(link => {
        const active = link.dataset.section === current.id;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(highlight); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    highlight();
    stopToc = () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }

  function renderGuide(id) {
    const guide = guides.find(item => item.id === id || encodeURIComponent(item.id) === id);
    if (!guide) {
      updateNav('');
      document.title = '未找到指南 · CatchUp CS101';
      document.getElementById('breadcrumb-current').textContent = '未找到指南';
      main.innerHTML = `<div class="empty-state">${icon('book')}<h1>这篇指南还没有收录</h1><p>链接可能有误，或者内容已经调整。</p><a class="primary-button" href="#">返回全部指南 ${icon('arrow')}</a></div>`;
      return;
    }
    const category = categoryFor(guide.category);
    updateNav(category.id);
    document.title = `${guide.title} · CatchUp CS101`;
    document.getElementById('breadcrumb-current').textContent = category.label;
    const back = activeEntry.returnList;
    const backHash = back ? back.hash : '#category/' + category.id;
    const backLabel = back ? '返回刚才的列表' : '返回' + category.label;
    const sections = list(guide.sections).map((section, index) => `<section class="article-section" id="section-${index}"><h2>${esc(section.title)}</h2>${list(section.paragraphs).map(paragraph => `<p>${esc(paragraph)}</p>`).join('')}${section.example ? `<div class="example-block"><span>换个角度想一想 / EXAMPLE</span><p>${esc(section.example)}</p></div>` : ''}${section.bullets ? `<ul>${list(section.bullets).map(item => `<li>${esc(item)}</li>`).join('')}</ul>` : ''}</section>`).join('');
    const sources = list(guide.sources).map(source => {
      let url;
      try { url = new URL(source.url); } catch { return ''; }
      return ['https:', 'http:'].includes(url.protocol) ? `<a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(source.label)} ↗</a>` : '';
    }).join('');
    const updated = guide.updatedAt ? `<span>更新：${esc(guide.updatedAt)}</span>` : '';
    main.innerHTML = `<a class="back-link" data-return-list href="${esc(backHash || '#')}">${icon('arrow')} ${backLabel}</a>
      <div class="article-layout"><article>
        <header class="article-header" style="${catStyle(category)}"><div class="card-top"><span class="category-icon">${icon(category.icon)}</span><span class="category-text">${category.label}</span></div><h1>${esc(guide.title)}</h1><p>${esc(guide.description)}</p><div class="article-meta"><span>${icon('clock')}约 ${esc(guide.minutes)} 分钟</span><span>${esc(guide.level)}</span><span>演示指南 · 待课程核验</span>${updated}</div></header>
        <div class="article-demo">阅读提醒：这是一篇通用概念示例，不是本校讲义整理，也不代表老师或助教审核。正式学习请对照课程材料；发现不一致时以课程要求为准。</div>
        ${sections}<div class="takeaways"><h2>读完之后，记住这几件事</h2>${list(guide.takeaways).map(item => `<p>${icon('check')}<span>${esc(item)}</span></p>`).join('')}</div>
        <div class="practice-callout"><div><span class="section-kicker">CHECK YOUR UNDERSTANDING</span><h2>读懂了？用几道题试试看。</h2><p>进入${category.label}练习，提交后查看解析。练习为示例题，记录仅保存在本浏览器。</p></div><a class="primary-button" data-article-practice href="${practiceHref(category.id)}">练习这个主题 ${icon('arrow')}</a></div>
        <section class="sources"><h2>继续阅读与参考</h2>${sources}<small>以上为一般概念参考，不表示课程授权或教师背书。AI 辅助内容需人工核验后再作为正式指南发布。</small></section>
      </article><aside class="article-toc" aria-label="本文目录"><strong>这一篇，我们会聊</strong>${list(guide.sections).map((section, index) => `<a href="#section-${index}" data-section="section-${index}">${esc(section.title)}</a>`).join('')}<button class="copy-link" id="copy-link">${icon('link')}复制本篇链接</button></aside></div>`;
    watchSections();
  }

  function renderAbout() {
    updateNav('');
    document.title = '关于这个小站 · CatchUp CS101';
    document.getElementById('breadcrumb-current').textContent = '关于这个小站';
    main.innerHTML = `<div class="about-page"><a class="back-link" href="#">${icon('arrow')}返回全部指南</a><div class="about-badge">CATCHUP CS101 · V2</div><h1>不是多一份讲义，<br>是多一个理解的角度。</h1>
      <p>这是 Vibe Code 小组的静态学习网站试运行版：按主题阅读指南，再通过概念练习检查理解。当前内容为演示稿，尚未按本校讲义完成审核。</p>
      <h2>这次能做什么？</h2><p>浏览分类、搜索指南、阅读解释与例子、完成单选和判断练习、查看解析与复习最近错题。不提供论坛、账号、网站内 AI 问答或正式考试服务。</p>
      <h2>记录放在哪里？</h2><p>答题记录仅尝试保存到当前浏览器的 localStorage，不会上传给团队，也不跨设备同步。清除网站数据、无痕浏览或改变本地文件位置可能导致记录丢失；存储不可用时会明确提示临时模式。导航位置使用会话存储尽力恢复，存储不可用也能正常阅读。</p>
      <h2>内容如何维护？</h2><p>收集获准使用的资料 → AI 辅助起草 → 人工核验 → 更新指南和题目数据 → 提交仓库并发布。链接到资料不等于获得复制或上传第三方 AI 的许可。</p>
      <h2>这个版本的边界</h2><p>当前仅提供亮色主题，不展示虚构阅读量或学习成效。示例内容不代表官方教材或教师认可；正式发布前由团队核对概念、答案和引用，标注课程范围、来源及更新时间。托管平台和外部参考网站可能记录常规访问日志。</p><a class="primary-button" href="practice.html">去做课程练习 ${icon('arrow')}</a></div>`;
  }

  function setDrawer(open) {
    open = open && mobile.matches;
    sidebar.classList.toggle('open', open);
    shade.classList.toggle('visible', open);
    document.body.classList.toggle('drawer-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? '关闭课程导航' : '打开课程导航');
    if (open) sidebar.querySelector('a')?.focus();
  }

  function closeMenu(restoreFocus = false) {
    const wasOpen = sidebar.classList.contains('open');
    setDrawer(false);
    if (restoreFocus && wasOpen) menuToggle.focus();
  }

  function toast(text) {
    const element = document.getElementById('toast');
    element.textContent = text;
    element.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.classList.remove('visible'), 3000);
  }

  async function copyLink() {
    try { await navigator.clipboard.writeText(location.href); toast('本篇链接已复制'); return; } catch { /* fallback */ }
    try {
      const field = document.createElement('textarea');
      field.value = location.href;
      field.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.append(field);
      field.select();
      const copied = document.execCommand('copy');
      field.remove();
      if (copied) { toast('本篇链接已复制'); return; }
    } catch { /* explicit failure notice */ }
    toast('无法自动复制，请复制浏览器地址栏中的链接');
  }

  search.addEventListener('input', () => {
    const nextQuery = search.value;
    if (route().page !== 'home') {
      // 先把「还没带上新搜索词」的旧状态存好，再离开当前页面；
      // 否则新搜索词会被写进指南页的历史记录，按返回时搜索框会凭空出现内容。
      saveEntry();
      query = nextQuery;
      navigate('', { focusMain: false, skipSave: true });
    } else {
      query = nextQuery;
      renderResults(route().category);
      saveEntry();
    }
  });

  document.addEventListener('click', event => {
    const sectionLink = event.target.closest('[data-section]');
    if (sectionLink) {
      event.preventDefault();
      const target = document.getElementById(sectionLink.dataset.section);
      target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      return;
    }
    const viewButton = event.target.closest('[data-view]');
    if (viewButton) {
      view = viewButton.dataset.view;
      document.getElementById('guide-results').classList.toggle('list-view', view === 'list');
      document.querySelectorAll('[data-view]').forEach(button => {
        button.classList.toggle('active', button.dataset.view === view);
        button.setAttribute('aria-pressed', String(button.dataset.view === view));
      });
      saveEntry();
    }
    if (event.target.closest('#clear-search')) {
      search.value = query = '';
      renderResults(route().category);
      saveEntry();
      search.focus();
    }
    if (event.target.closest('#copy-link')) copyLink();
    const link = event.target.closest('a');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;
    const href = link.getAttribute('href');
    if (!href?.startsWith('#')) { saveEntry(); closeMenu(); return; }
    event.preventDefault();
    if (link.hasAttribute('data-return-list') && activeEntry.returnList) {
      if (activeEntry.backViaHistory) history.back();
      else navigate(activeEntry.returnList.hash, { replace: true, entry: activeEntry.returnList });
    } else navigate(href);
  });

  menuToggle.addEventListener('click', () => setDrawer(!sidebar.classList.contains('open')));
  shade.addEventListener('click', () => closeMenu(true));
  mobile.addEventListener('change', () => closeMenu());
  document.getElementById('skip-link').addEventListener('click', () => { closeMenu(); main.focus(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (sidebar.classList.contains('open')) { closeMenu(true); return; }
      if (document.activeElement === search && search.value) {
        search.value = query = '';
        if (route().page === 'home') renderResults(route().category);
        saveEntry();
      } else search.blur();
    }
    if (sidebar.classList.contains('open') && event.key === 'Tab') {
      const items = [menuToggle, ...sidebar.querySelectorAll('a, button')];
      const index = items.indexOf(document.activeElement);
      event.preventDefault();
      items[(index + (event.shiftKey ? -1 : 1) + items.length) % items.length].focus();
    }
    const element = document.activeElement;
    if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(element.tagName) && !element.isContentEditable) {
      event.preventDefault();
      closeMenu();
      search.focus();
    }
  });

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  // 滚动会让每帧都触发写入（history.replaceState + sessionStorage 都是同步操作）。
  // 这里节流为最多 200ms 一次，并保留一次尾调用，确保停下后最终位置一定落盘。
  let saveStamp = 0;
  let saveTimer = 0;
  function queueSave() {
    const now = performance.now();
    if (now - saveStamp >= 200) {
      saveStamp = now;
      saveEntry();
      return;
    }
    if (!saveTimer) {
      saveTimer = setTimeout(() => {
        saveTimer = 0;
        saveStamp = performance.now();
        saveEntry();
      }, 200);
    }
  }
  window.addEventListener('scroll', queueSave, { passive: true });
  window.addEventListener('pagehide', () => saveEntry(true));
  window.addEventListener('popstate', () => {
    const entry = cleanEntry(history.state, location.hash) || { catchup: 2, hash: canonicalHash(location.hash), query: '', view: 'grid', y: 0 };
    activate(entry);
  });
  window.addEventListener('hashchange', () => {
    if (activeEntry?.hash === canonicalHash(location.hash)) return;
    const entry = cleanEntry(history.state, location.hash) || { catchup: 2, hash: canonicalHash(location.hash), query: '', view: 'grid', y: 0 };
    activate(entry);
  });

  let initial = cleanEntry(history.state, location.hash);
  if (!initial) {
    try {
      initial = cleanEntry(JSON.parse(sessionStorage.getItem(sessionKey)), location.hash);
      if (initial) initial.backViaHistory = false;
    } catch { /* optional session state */ }
  }
  activate(initial || { catchup: 2, hash: canonicalHash(location.hash), query: '', view: 'grid', y: 0 }, false);
})();
