(() => {
  'use strict';
  const categories = [
    { id: 'all', label: '全部指南', icon: 'grid', color: '#7764b9', bg: '#f0edf9' },
    { id: 'foundations', label: '计算基础', icon: 'code', color: '#708763', bg: '#f0f4e9' },
    { id: 'logic', label: '逻辑思维', icon: 'logic', color: '#bf9064', bg: '#fcf3e9' },
    { id: 'algorithms', label: '算法思维', icon: 'route', color: '#668eaa', bg: '#edf4fa' },
    { id: 'systems', label: '系统思维', icon: 'chip', color: '#9477ac', bg: '#f4eef9' },
    { id: 'networks', label: '网络思维', icon: 'globe', color: '#6d9e94', bg: '#edf7f3' }
  ];
  const guides = Array.isArray(window.GUIDES) ? window.GUIDES : [];
  const main = document.getElementById('main');
  const search = document.getElementById('search');
  const nav = document.getElementById('category-nav');
  let query = '';
  let view = 'grid';
  let toastTimer;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const categoryFor = id => categories.find(category => category.id === id) || categories[0];
  const catStyle = category => `--cat-color:${category.color};--cat-bg:${category.bg}`;
  const count = id => id === 'all' ? guides.length : guides.filter(guide => guide.category === id).length;
  const route = () => {
    const hash = location.hash.slice(1);
    if (hash.startsWith('guide/')) return { page: 'guide', id: hash.slice(6) };
    if (hash === 'about') return { page: 'about' };
    if (hash.startsWith('category/')) return { page: 'home', category: categoryFor(hash.slice(9)).id };
    return { page: 'home', category: 'all' };
  };
  function updateNav(categoryId) {
    nav.innerHTML = categories.map(category => `<a class="nav-item ${category.id === categoryId ? 'active' : ''}" href="${category.id === 'all' ? '#' : '#category/' + category.id}" ${category.id === categoryId ? 'aria-current="page"' : ''}>${icon(category.icon)}<span>${category.label}</span><span class="nav-count">${count(category.id)}</span></a>`).join('');
  }
  function card(guide) {
    const category = categoryFor(guide.category);
    return `<a class="guide-card" href="#guide/${encodeURIComponent(guide.id)}" style="${catStyle(category)}"><div class="card-top"><span class="category-icon">${icon(category.icon)}</span><span class="category-text">${category.label}</span><span class="level-pill">${esc(guide.level)}</span></div><h3>${esc(guide.title)}</h3><p>${esc(guide.description)}</p><div class="card-tags">${guide.tags.map(tag => `<span>${esc(tag)}</span>`).join('')}</div><div class="card-bottom"><span>${icon('clock')}约 ${esc(guide.minutes)} 分钟阅读</span>${icon('arrow')}</div></a>`;
  }
  function filtered(category) {
    const normalized = query.trim().toLocaleLowerCase();
    return guides.filter(guide => (category === 'all' || guide.category === category) && (!normalized || [guide.title, guide.description, categoryFor(guide.category).label, ...guide.tags, ...guide.sections.flatMap(section => [section.title, ...section.paragraphs, ...(section.bullets || []), section.example || ''])].join(' ').toLocaleLowerCase().includes(normalized)));
  }
  function renderResults(category) {
    const results = filtered(category);
    document.getElementById('result-description').textContent = query.trim() ? `找到 ${results.length} 篇相关指南 · 搜索“${query.trim()}”` : `${category === 'all' ? '从你感兴趣的概念开始，不必按顺序读。' : '换一个角度，理清这一部分的核心概念。'} 共 ${results.length} 篇`;
    document.getElementById('guide-results').innerHTML = results.length ? results.map(card).join('') : `<div class="empty-state">${icon('search')}<h3>暂时没找到这个概念</h3><p>试试“网页”“二进制”或“逻辑”，<br>也可以清空搜索，看看当前课程的指南。</p><button class="text-button" id="clear-search">清空搜索</button></div>`;
  }
  function renderHome(categoryId) {
    const category = categoryFor(categoryId);
    updateNav(categoryId);
    document.title = `${category.label} · CatchUp CS101`;
    document.getElementById('breadcrumb-current').textContent = category.label;
    main.innerHTML = `<section class="hero"><div class="hero-copy"><div class="eyebrow">A LITTLE CLARITY, EVERY DAY</div><h1>把抽象概念，<br>讲成<em>听得懂的话。</em></h1><p>一份来自同学视角的 CS101 学习指南。<br>少一点术语堆砌，多一点「原来如此」。</p><div class="hero-bottom"><a class="primary-button" href="${guides.length ? '#guide/' + encodeURIComponent(guides[0].id) : '#about'}">从一篇指南开始 ${icon('arrow')}</a><span class="hero-meta">不用登录 · 按需阅读</span></div></div><div class="hero-art" aria-hidden="true"><div class="art-orbit"></div><div class="art-card art-input"><small>IN THE CLASSROOM</small><strong>「这是什么意思？」</strong></div><div class="art-plus">✳</div><div class="art-card art-output"><small>ONE GUIDE LATER</small><strong>「原来是这样！」</strong></div><span class="art-star">✧</span></div></section><div class="intro-strip"><p><strong>不用一次弄懂所有知识。</strong> 找到你现在需要的那一篇就好。</p><div class="tiny-stats"><span><b>${guides.length.toString().padStart(2, '0')}</b>篇示例指南</span><span><b>05</b>个学习主题</span></div></div><section aria-label="学习指南"><div class="section-heading"><div><div class="section-kicker">EXPLORE THE GUIDES</div><h2>${categoryId === 'all' ? '慢慢学，也能想明白' : category.label + '，一点点拆开看'}</h2><p id="result-description" role="status" aria-live="polite"></p></div><div class="view-switch" aria-label="显示方式"><button data-view="grid" class="${view === 'grid' ? 'active' : ''}" aria-label="卡片视图" aria-pressed="${view === 'grid'}">${icon('grid')}</button><button data-view="list" class="${view === 'list' ? 'active' : ''}" aria-label="列表视图" aria-pressed="${view === 'list'}">${icon('list')}</button></div></div><div class="filter-row" aria-label="按学习主题筛选">${categories.map(cat => `<a class="filter-chip ${cat.id === categoryId ? 'active' : ''}" ${cat.id === categoryId ? 'aria-current="page"' : ''} href="${cat.id === 'all' ? '#' : '#category/' + cat.id}">${cat.id === 'all' ? '全部' : cat.label}<span>${count(cat.id)}</span></a>`).join('')}</div><div class="guides-grid ${view === 'list' ? 'list-view' : ''}" id="guide-results"></div></section><div class="bottom-note">${icon('book')}<p><strong>内容说明</strong>　当前指南为通用概念演示，不代表教师讲义或课程标准答案；正式发布前需由团队结合课程资料核验。</p><a href="#about">关于内容 ↗</a></div>`;
    renderResults(categoryId);
  }
  function renderGuide(id) {
    const guide = guides.find(item => item.id === id || encodeURIComponent(item.id) === id);
    if (!guide) {
      updateNav('');
      document.title = '未找到指南 · CatchUp CS101';
      document.getElementById('breadcrumb-current').textContent = '未找到指南';
      main.innerHTML = `<div class="empty-state">${icon('book')}<h3>这篇指南还没有收录</h3><p>链接可能有误，或者内容已经调整。</p><a class="primary-button" href="#">返回全部指南 ${icon('arrow')}</a></div>`;
      return;
    }
    const category = categoryFor(guide.category);
    updateNav(category.id);
    document.title = `${guide.title} · CatchUp CS101`;
    document.getElementById('breadcrumb-current').textContent = category.label;
    main.innerHTML = `<a class="back-link" href="#category/${category.id}">${icon('arrow')} 返回${category.label}</a><div class="article-layout"><article><header class="article-header" style="${catStyle(category)}"><div class="card-top"><span class="category-icon">${icon(category.icon)}</span><span class="category-text">${category.label}</span></div><h1>${esc(guide.title)}</h1><p>${esc(guide.description)}</p><div class="article-meta"><span>${icon('clock')}约 ${esc(guide.minutes)} 分钟</span><span>${esc(guide.level)}</span><span>通用概念 · 演示指南</span></div></header><div class="article-demo">阅读提醒：这是一篇示例内容，不是对本校讲义的整理，也不代表老师或助教审核。正式学习请对照课程材料；发现不一致时以课程要求为准。</div>${guide.sections.map((section, index) => `<section class="article-section" id="section-${index}"><h2>${esc(section.title)}</h2>${section.paragraphs.map(paragraph => `<p>${esc(paragraph)}</p>`).join('')}${section.example ? `<div class="example-block"><span>换个角度想一想 / EXAMPLE</span><p>${esc(section.example)}</p></div>` : ''}${section.bullets ? `<ul>${section.bullets.map(item => `<li>${esc(item)}</li>`).join('')}</ul>` : ''}</section>`).join('')}<div class="takeaways"><h2>读完之后，记住这几件事</h2>${guide.takeaways.map(item => `<p>${icon('check')}<span>${esc(item)}</span></p>`).join('')}</div><section class="sources"><h2>继续阅读与参考</h2>${guide.sources.map(source => { let url; try { url = new URL(source.url); } catch { return ''; } return ['https:', 'http:'].includes(url.protocol) ? `<a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(source.label)} ↗</a>` : ''; }).join('')}<small>以上为一般概念参考，不表示课程授权或教师背书。AI 辅助编写的内容需人工核验后再作为正式指南发布。</small></section></article><aside class="article-toc" aria-label="本文目录"><strong>这一篇，我们会聊</strong>${guide.sections.map((section, index) => `<a href="#section-${index}" data-section="section-${index}">${esc(section.title)}</a>`).join('')}<button class="copy-link" id="copy-link">${icon('link')}复制本篇链接</button></aside></div>`;
  }
  function renderAbout() {
    updateNav('');
    document.title = '关于这个小站 · CatchUp CS101';
    document.getElementById('breadcrumb-current').textContent = '关于这个小站';
    main.innerHTML = `<div class="about-page"><a class="back-link" href="#">${icon('arrow')}返回全部指南</a><div class="about-badge">ABOUT THIS LITTLE SPACE</div><h1>不是多一份讲义，<br>是多一个理解的角度。</h1><p>CatchUp CS101是 Vibe Code 小组的 CS101 学习指南网站原型。我们希望把抽象概念拆开、用贴近日常的语言解释，让同学根据当前需要选择阅读。</p><h2>这个版本做什么？</h2><p>按主题浏览指南、搜索概念、阅读解释与例子。不做账号、发帖、卡点提交或网站内 AI 问答，也不会将你的输入提交给 AI 服务。</p><h2>内容从哪里来？</h2><p>目前所有文章都是通用计算机概念的演示内容，不是本校课件整理，也没有教师审核或授权的暗示。上线正式指南前，团队应确认资料使用和第三方 AI 处理权限，人工核对概念、代码、引用与课程要求，标注来源和更新日期。</p><h2>我们怎样维护？</h2><p>收集获准使用的资料 → AI 辅助起草 → 人工核对和改写 → 更新指南文件 → 发布网页。静态文件托管，无需搭建数据库；具体托管平台仍可能记录常规访问日志。</p><h2>怎样判断有没有帮助？</h2><p>先让少量同学实际找一篇指南、读完解释，再用访谈收集反馈。这一版不展示虚构阅读量、用户评价或学习效果数据。</p><a class="primary-button" href="#">回去看看指南 ${icon('arrow')}</a></div>`;
  }
  function closeMenu() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-shade').classList.remove('visible');
    document.getElementById('menu-toggle').setAttribute('aria-expanded', 'false');
  }
  function render() {
    const state = route();
    if (state.page === 'guide') renderGuide(state.id);
    else if (state.page === 'about') renderAbout();
    else renderHome(state.category);
    closeMenu();
  }
  function toast(text) {
    const element = document.getElementById('toast');
    element.textContent = text;
    element.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.classList.remove('visible'), 3000);
  }
  search.addEventListener('input', () => {
    query = search.value;
    const state = route();
    if (state.page !== 'home') location.hash = '';
    else renderResults(state.category);
  });
  document.addEventListener('click', async event => {
    const sectionLink = event.target.closest('[data-section]');
    if (sectionLink) {
      event.preventDefault();
      document.getElementById(sectionLink.dataset.section)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }
    const viewButton = event.target.closest('[data-view]');
    if (viewButton) {
      view = viewButton.dataset.view;
      document.getElementById('guide-results').classList.toggle('list-view', view === 'list');
      document.querySelectorAll('[data-view]').forEach(button => { button.classList.toggle('active', button.dataset.view === view); button.setAttribute('aria-pressed', String(button.dataset.view === view)); });
    }
    if (event.target.closest('#clear-search')) { search.value = ''; query = ''; renderResults(route().category); search.focus(); }
    if (event.target.closest('#copy-link')) {
      try { await navigator.clipboard.writeText(location.href); toast('本篇链接已复制'); }
      catch { toast('无法自动复制，请复制浏览器地址栏中的链接'); }
    }
  });
  document.getElementById('menu-toggle').addEventListener('click', () => {
    const open = document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebar-shade').classList.toggle('visible', open);
    document.getElementById('menu-toggle').setAttribute('aria-expanded', String(open));
  });
  document.getElementById('sidebar-shade').addEventListener('click', closeMenu);
  nav.addEventListener('click', closeMenu);
  document.addEventListener('keydown', event => {
    const typing = ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if (event.key === '/' && !typing) { event.preventDefault(); search.focus(); }
    if (event.key === 'Escape') { closeMenu(); search.blur(); }
  });
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
  render();
})();
