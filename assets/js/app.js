/* ═══════════════════════════════════════════════════════════
   USE GITHUB — 应用主逻辑
   数据源：GitHub REST API v3（公开接口，支持 CORS）
   · 搜索 / 趋势榜单 / 收藏 / 最近浏览
   · README 抽屉预览（语言分布、贡献者、Releases）
   · 本地缓存 + 配额监控 + Token 提额
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ─────────── 常量 ─────────── */
  var API_BASE = 'https://api.github.com';
  var DAY = 86400000;
  var MAX_PAGE = 34;            // GitHub Search 最多返回 1000 条
  var LS = {
    token: 'ug:token',
    fav: 'ug:favorites',
    recent: 'ug:recent',
    theme: 'ug:theme',
    perPage: 'ug:perPage',
    view: 'ug:view',
    ai: 'ug:ai',
    aiOn: 'ug:aiOn',
    trAuto: 'ug:trAuto',
    searchHistory: 'ug:searchHistory'
  };

  var LANG_COLOR = {
    'JavaScript': '#f1e05a', 'TypeScript': '#3178c6', 'Python': '#3572a5',
    'Java': '#b07219', 'Go': '#00add8', 'Rust': '#dea584', 'C': '#6b7280',
    'C++': '#f34b7d', 'C#': '#178600', 'Ruby': '#701516', 'PHP': '#4f5d95',
    'Swift': '#f05138', 'Kotlin': '#a97bff', 'Dart': '#00b4ab', 'Shell': '#89e051',
    'HTML': '#e34c26', 'CSS': '#563d7c', 'Vue': '#41b883', 'Jupyter Notebook': '#da5b0b',
    'Lua': '#4b6bd6', 'Scala': '#c22d40', 'Elixir': '#6e4a7e', 'Haskell': '#5e5086',
    'Zig': '#ec915c', 'R': '#198ce7', 'MATLAB': '#e16737', 'Perl': '#0298c3',
    'Clojure': '#db5855', 'Assembly': '#6e4c13', 'Objective-C': '#438eff',
    'PowerShell': '#4a90d9', 'Dockerfile': '#384d54', 'Makefile': '#427819',
    'TeX': '#3d6117', 'Astro': '#ff5a03', 'Svelte': '#ff3e00', 'Nim': '#ffc200',
    'OCaml': '#3be133', 'FastAPI': '#05998b'
  };

  var LANGS = [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'Rust', 'C', 'C++',
    'C#', 'PHP', 'Ruby', 'Swift', 'Kotlin', 'Dart', 'Shell', 'Vue'
  ];

  /* ─────────── 工具 ─────────── */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return MiniMark.escapeHtml(s == null ? '' : String(s)); }

  function truncate(s, n) {
    s = String(s == null ? '' : s);
    return s.length > n ? s.slice(0, n) + '…' : s;
  }

  function hashStr(s) {
    var h = 5381;
    s = String(s == null ? '' : s);
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }

  function fmtNum(n) {
    n = Number(n) || 0;
    if (n >= 1e9) return (n / 1e9).toFixed(1).replace(/\.0$/, '') + 'b';
    if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'm';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return String(n);
  }

  function fmtBytes(n) {
    n = Number(n) || 0;
    if (n >= 1048576) return (n / 1048576).toFixed(1).replace(/\.0$/, '') + ' MB';
    if (n >= 1024) return Math.round(n / 1024) + ' KB';
    return n + ' B';
  }

  function timeAgo(iso) {
    if (!iso) return '';
    var diff = (Date.now() - new Date(iso).getTime()) / 1000;
    if (isNaN(diff)) return '';
    if (diff < 60) return '刚刚';
    if (diff < 3600) return Math.floor(diff / 60) + ' 分钟前';
    if (diff < 86400) return Math.floor(diff / 3600) + ' 小时前';
    if (diff < 2592000) return Math.floor(diff / 86400) + ' 天前';
    if (diff < 31536000) return Math.floor(diff / 2592000) + ' 个月前';
    return Math.floor(diff / 31536000) + ' 年前';
    }

  function daysAgo(n) {
    return new Date(Date.now() - n * DAY).toISOString().slice(0, 10);
  }

  function langColor(lang) { return LANG_COLOR[lang] || '#8b95a5'; }

  function debounce(fn, wait) {
    var t;
    var wrapped = function () {
      var args = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, wait);
    };
    wrapped.cancel = function () { clearTimeout(t); };
    return wrapped;
  }

  function store(ns, val) {
    try {
      if (val === null) localStorage.removeItem(LS[ns]);
      else localStorage.setItem(LS[ns], JSON.stringify(val));
    } catch (e) { /* 隐私模式忽略 */ }
  }
  function load(ns, fallback) {
    try {
      var raw = localStorage.getItem(LS[ns]);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (e) { return fallback; }
  }

  /* AI 理解结果 / 译文等独立缓存（带时间戳，按条数淘汰） */
  function lsGet(key) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function lsSet(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function lsTrim(prefix, max) {
    try {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(prefix) === 0) keys.push(k);
      }
      if (keys.length <= max) return;
      keys.sort(function (a, b) { return ((lsGet(a) || {}).t || 0) - ((lsGet(b) || {}).t || 0); });
      for (var j = 0; j < keys.length - max; j++) localStorage.removeItem(keys[j]);
    } catch (e) {}
  }

  /* ─────────── 状态 ─────────── */
  var state = {
    mode: 'home',            // home | search | trending | favorites | recent
    type: 'repositories',
    q: '',
    lang: '',
    sort: 'best',
    time: '',
    stars: '',
    entry: 'weekly',
    page: 1,
    perPage: 30,
    items: [],
    total: 0,
    loading: false,
    exhausted: false,
    view: 'grid',
    favorites: [],
    recent: [],
    searchHistory: [],
    detail: null,
    quota: { search: null, core: null },
    lastKind: 'repositories',
    ai: { enabled: false, plan: null, ranking: null, busy: false, rankBusy: false }
  };

  /* ─────────── 缓存 ─────────── */
  var CACHE_PREFIX = 'ug:c:';

  function cacheGet(key) {
    try {
      var raw = localStorage.getItem(CACHE_PREFIX + key);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !o.t || Date.now() - o.t > (o.ttl || 600000)) {
        localStorage.removeItem(CACHE_PREFIX + key);
        return null;
      }
      return o.d;
    } catch (e) { return null; }
  }

  function cacheSet(key, data, ttl) {
    try {
      localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ t: Date.now(), ttl: ttl, d: data }));
      trimCache();
    } catch (e) {
      // 空间不足：丢掉一半缓存再试一次
      try { pruneCache(0.6); localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ t: Date.now(), ttl: ttl, d: data })); } catch (e2) {}
    }
  }

  function pruneCache(ratio) {
    var entries = [];
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf(CACHE_PREFIX) === 0) {
        var t = 0;
        try { t = JSON.parse(localStorage.getItem(k)).t || 0; } catch (e) {}
        entries.push({ k: k, t: t });
      }
    }
    entries.sort(function (a, b) { return a.t - b.t; });
    var n = Math.max(1, Math.floor(entries.length * ratio));
    for (var j = 0; j < n; j++) localStorage.removeItem(entries[j].k);
  }

  function trimCache() {
    var count = 0;
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf(CACHE_PREFIX) === 0) count++;
    }
    if (count > 60) pruneCache(0.4);
  }

  /* ─────────── GitHub API ─────────── */
  var pendingQuota = null;

  function applyQuotaHeaders(res) {
    var rem = res.headers.get('x-ratelimit-remaining');
    var lim = res.headers.get('x-ratelimit-limit');
    if (rem === null || lim === null) return;
    var resource = /search/i.test(res.url) ? 'search' : 'core';
    state.quota[resource] = { remaining: +rem, limit: +lim };
    renderQuota();
  }

  async function api(path, params, ttl) {
    var url = new URL(path.indexOf('http') === 0 ? path : API_BASE + path);
    if (params) {
      Object.keys(params).forEach(function (k) {
        var v = params[k];
        if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
      });
    }
    var key = url.toString();

    if (ttl) {
      var hit = cacheGet(key);
      if (hit) return hit;
    }

    var headers = { 'Accept': 'application/vnd.github+json' };
    var token = load('token', '');
    if (token) headers.Authorization = 'Bearer ' + token;

    var res;
    try {
      res = await fetch(url.toString(), { headers: headers });
    } catch (e) {
      var netErr = new Error('网络请求失败，请检查网络或代理设置。');
      netErr.kind = 'network';
      throw netErr;
    }

    applyQuotaHeaders(res);

    if (!res.ok) {
      var body = {};
      try { body = await res.json(); } catch (e) {}
      var err = new Error(body.message || ('HTTP ' + res.status));
      err.status = res.status;
      err.kind = res.status === 403 || res.status === 429 ? 'rate' : (res.status === 404 ? 'notfound' : 'http');
      err.reset = res.headers.get('x-ratelimit-reset');
      if (err.kind === 'rate' && !err.reset) {
        var ra = res.headers.get('retry-after');
        if (ra) err.reset = String(Math.floor(Date.now() / 1000) + (+ra));
      }
      throw err;
    }

    var data = await res.json();
    if (ttl) cacheSet(key, data, ttl);
    return data;
  }

  /* ─────────── UI：配额 / 进度条 / toast ─────────── */
  function renderQuota(reset) {
    var chip = $('#quotaChip');
    var text = $('#quotaText');
    var s = state.quota.search;
    var c = state.quota.core;
    if (!s && !c) { text.textContent = '读取配额…'; return; }
    var parts = [];
    if (s) parts.push('搜索 ' + s.remaining + '/' + s.limit);
    if (c) parts.push('核心 ' + c.remaining + '/' + c.limit);
    text.textContent = parts.join(' · ');
    chip.classList.remove('warn', 'err');
    var low = (s && s.remaining <= 2) || (c && c.remaining <= 5);
    var zero = (s && s.remaining === 0) || (c && c.remaining === 0);
    if (zero) chip.classList.add('err');
    else if (low) chip.classList.add('warn');
  }

  async function refreshQuota() {
    try {
      var data = await api('/rate_limit', null, 60000);
      if (data && data.resources) {
        state.quota.search = { remaining: data.resources.search.remaining, limit: data.resources.search.limit };
        state.quota.core = { remaining: data.resources.core.remaining, limit: data.resources.core.limit };
        renderQuota();
      }
    } catch (e) { /* 静默 */ }
  }

  function setBusy(on) {
    var bar = $('#scrollProgress');
    if (on) {
      bar.style.opacity = '1';
      bar.style.width = '62%';
    } else {
      bar.style.width = '100%';
      setTimeout(function () { bar.style.opacity = '0'; bar.style.width = '0'; }, 360);
    }
  }

  var toastTimer;
  function toast(msg, isErr) {
    var el = $('#toast');
    var text = msg;
    try {
      if (window.I18N && typeof I18N.t === 'function') text = I18N.t(msg);
    } catch (e) { text = msg; }
    el.textContent = text;
    el.className = 'toast show' + (isErr ? ' err' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.className = 'toast'; }, 2600);
  }

  function copyText(text, label) {
    var okMsg = label ? I18N.t(label) + I18N.t('已复制') : I18N.t('已复制到剪贴板');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast(okMsg); } catch (e) { toast('复制失败', true); }
      document.body.removeChild(ta);
    }
  }

  /* ─────────── 查询构造 ─────────── */
  function buildQuery() {
    var parts = [];
    var plan = state.ai.enabled ? state.ai.plan : null;

    if (plan) {
      // AI 模式：用模型给出的英文关键词，中文原句不拼进查询（GitHub 不认）
      var words = String(plan.keywords || '').split(' ').filter(Boolean);
      if (plan.relaxed2) words = words.slice(0, 1);
      else if (plan.relaxed) words = words.slice(0, 2);
      var kws = words.join(' ');
      if (kws) parts.push(kws);

      // 主题与排除词能把范围收得更准，放宽时让位
      if (!plan.relaxed && plan.topics && plan.topics.length) {
        plan.topics.forEach(function (t) { parts.push('topic:' + t); });
      }
      if (!plan.relaxed && plan.exclude && plan.exclude.length) {
        plan.exclude.forEach(function (w) { parts.push('-' + w); });
      }

      var lang = state.lang || (plan.relaxed2 ? '' : plan.language);
      if (lang) parts.push('language:"' + lang + '"');
      if (state.stars) parts.push('stars:>=' + state.stars);
      else if (plan.relaxed2) { /* 星标完全放开 */ }
      else if (plan.relaxed) parts.push('stars:>=100');
      else if (plan.minStars) parts.push('stars:>=' + plan.minStars);
      if (state.time) parts.push('pushed:>=' + daysAgo(+state.time));
      parts.push('archived:false');
      return parts.join(' ').trim();
    }

    var raw = state.q.trim();
    if (raw) parts.push(raw);

    if (state.type === 'repositories') {
      if (state.lang && raw.indexOf('language:') === -1) parts.push('language:"' + state.lang + '"');
      if (state.stars) parts.push('stars:>=' + state.stars);
      if (state.time) parts.push('pushed:>=' + daysAgo(+state.time));
      if (raw.indexOf('archived:') === -1) parts.push('archived:false');
    }
    return parts.join(' ').trim();
  }

  function trendQuery() {
    var base;
    if (state.entry === 'fresh') base = 'created:>=' + daysAgo(1) + ' stars:>3';
    else if (state.entry === 'alltime') base = 'stars:>50000';
    else base = 'created:>=' + daysAgo(7) + ' stars:>30';
    if (state.lang) base += ' language:"' + state.lang + '"';
    return base;
  }

  function buildConfig() {
    if (state.mode === 'favorites' || state.mode === 'recent') return null;

    var path, q, sort, perPage, ttl, kind;

    if (state.mode === 'home') {
      path = '/search/repositories';
      q = 'stars:>30 created:>=' + daysAgo(7);
      sort = 'stars';
      perPage = 12;
      ttl = 300000;
      kind = 'repositories';
    } else if (state.mode === 'trending') {
      path = '/search/repositories';
      q = trendQuery();
      sort = state.sort === 'best' ? 'stars' : state.sort;
      perPage = state.perPage;
      ttl = 300000;
      kind = 'repositories';
    } else {
      q = buildQuery();
      if (!q) return null;
      kind = state.type;
      path = kind === 'users' ? '/search/users' : '/search/repositories';
      sort = state.sort;
      perPage = state.perPage;
      ttl = 600000;
    }

    var params = { q: q, per_page: perPage, page: state.page };
    if (sort && sort !== 'best') {
      if (kind === 'users') {
        params.sort = sort === 'stars' ? 'followers' : (sort === 'forks' ? 'repositories' : 'joined');
      } else {
        params.sort = sort;
        params.order = 'desc';
      }
    }

    return { path: path, params: params, ttl: ttl, kind: kind };
  }

  /* ─────────── 搜索主流程 ─────────── */
  var pendingSearch = null;
  var loadPaused = false;   // 翻页失败后暂停自动加载，等用户点「加载更多」再试

  async function search(opts) {
    opts = opts || {};
    var reset = opts.reset !== false;

    if (state.mode === 'favorites' || state.mode === 'recent') {
      renderLocalList();
      return;
    }

    // 正在请求时不要直接丢弃新查询：记住最后一次，结束后自动补发
    if (state.loading) {
      if (reset) pendingSearch = opts;
      return;
    }

    var cfg = buildConfig();
    if (!cfg) {
      goHome();
      return;
    }

    if (reset) {
      state.page = 1;
      state.items = [];
      state.total = 0;
      state.exhausted = false;
      loadPaused = false;
    }

    state.loading = true;
    setBusy(true);
    if (reset) renderSkeleton();

    try {
      var data = await api(cfg.path, cfg.params, cfg.ttl);
      var items = data.items || [];

      state.total = typeof data.total_count === 'number' ? data.total_count : items.length;
      state.items = reset ? items : state.items.concat(items);
      state.exhausted = items.length < cfg.params.per_page ||
        state.page >= MAX_PAGE ||
        state.items.length >= Math.min(state.total, 1000);
      loadPaused = false;

      $('#stateBox').hidden = true;
      state.lastKind = cfg.kind;
      renderResults(items, !reset, cfg.kind);
      updateResultHead();
      renderFavCount();

      // AI 条件太严导致 0 结果时逐级放宽：先砍关键词 + 降星标，再放开星标和语言
      if (reset && state.ai.enabled && state.ai.plan && !state.items.length && cfg.kind === 'repositories') {
        var plan = state.ai.plan;
        if (!plan.relaxed) {
          plan.relaxed = true;
          renderAIBanner(plan);
          toast('原条件没有结果，已自动放宽关键词与星标');
          pendingSearch = { reset: true };
        } else if (!plan.relaxed2) {
          plan.relaxed2 = true;
          renderAIBanner(plan);
          toast('还是没结果，已放开星标与语言限制再试一次');
          pendingSearch = { reset: true };
        }
      }

      if (data.incomplete_results) toast('GitHub 返回的结果不完整，可换用更精确的关键词');
    } catch (e) {
      if (reset) {
        $('#results').innerHTML = '';
        state.items = [];
        showError(e);
      } else {
        // 翻页失败：保留已渲染结果，把页码退回去，用户点「加载更多」重试同一页
        state.page = Math.max(1, state.page - 1);
        loadPaused = true;
        toast(e.kind === 'rate' ? '加载更多失败：请求额度用完了，稍后再试' : '加载更多失败，已保留当前结果，可重试', true);
      }
      updateResultHead();
    } finally {
      state.loading = false;
      setBusy(false);
      updateLoadMore();
      if (pendingSearch) {
        var p = pendingSearch;
        pendingSearch = null;
        search(p);
      }
    }
  }

  function loadMore() {
    if (state.loading || state.exhausted || loadPaused) return;
    state.page += 1;
    search({ reset: false });
  }

  function renderSkeleton() {
    var grid = $('#results');
    grid.innerHTML = '';
    $('#stateBox').hidden = true;
    var n = 8;
    var html = '';
    for (var i = 0; i < n; i++) {
      html += '<div class="skeleton-card">' +
        '<div class="sk-head"><div class="sk-sq"></div><div style="flex:1">' +
        '<div class="sk-line" style="width:40%;height:9px"></div>' +
        '<div class="sk-line" style="width:62%;height:14px;margin-bottom:0"></div></div></div>' +
        '<div class="sk-line" style="width:92%"></div>' +
        '<div class="sk-line" style="width:78%"></div>' +
        '<div class="sk-line" style="width:56%"></div>' +
        '<div class="sk-line" style="width:34%;margin-top:16px;margin-bottom:0"></div>' +
        '</div>';
    }
    grid.innerHTML = html;
    updateLoadMore();
  }

  function updateLoadMore() {
    var wrap = $('#loadMoreWrap');
    var btn = $('#loadMoreBtn');
    if (state.loading || !state.items.length || state.exhausted) {
      wrap.hidden = true;
      return;
    }
    wrap.hidden = false;
    btn.disabled = false;
    btn.textContent = '加载更多（第 ' + (state.page + 1) + ' 页）';
  }

  function updateResultHead() {
    var head = $('#resultHead');
    var title = $('#resultTitle');
    var sub = $('#resultSub');
    var randomBtn = $('#randomBtn');
    renderEntrySeg();

    if (!state.items.length && !state.loading) {
      head.hidden = true;
      return;
    }
    head.hidden = false;
    randomBtn.hidden = state.mode === 'favorites' || state.mode === 'recent' || state.lastKind === 'users';

    if (state.mode === 'home') {
      title.textContent = '本周热门';
      sub.textContent = '过去 7 天创建、星标数最高的项目 · 共 ' + fmtNum(state.total) + ' 个候选';
    } else if (state.mode === 'trending') {
      var map = { fresh: '今日新星', weekly: '本周热门', alltime: '历史最热' };
      title.textContent = '趋势榜单 · ' + (map[state.entry] || '本周热门');
      sub.textContent = state.entry === 'alltime'
        ? '全站星标数 50k+ 的顶级仓库 · 共 ' + fmtNum(state.total) + ' 个'
        : '窗口内创建并快速获得关注的项目 · 共 ' + fmtNum(state.total) + ' 个';
    } else if (state.lastKind === 'users') {
      title.textContent = '用户搜索结果';
      sub.textContent = '“' + state.q + '” · 共 ' + fmtNum(state.total) + ' 位开发者';
    } else if (state.ai.enabled && state.ai.plan) {
      title.textContent = 'AI 搜索 · ' + truncate(state.q, 26);
      sub.textContent = '自然语言已转成检索条件 · 共 ' + fmtNum(state.total) + ' 个仓库 · 已加载 ' + state.items.length;
    } else {
      title.textContent = state.q.trim() ? '“' + state.q + '” 的搜索结果' : '筛选结果';
      var extra = [];
      if (state.lang) extra.push(state.lang);
      if (state.stars) extra.push('★ > ' + fmtNum(+state.stars));
      if (state.time) extra.push('近 ' + state.time + ' 天更新');
      sub.textContent = '共 ' + fmtNum(state.total) + ' 个仓库' +
        (extra.length ? ' · ' + extra.join(' · ') : '') +
        ' · 已加载 ' + state.items.length;
    }
  }

  /* ─────────── 渲染：卡片 ─────────── */
  function repoCard(repo, i) {
    var full = repo.full_name || '';
    var owner = repo.owner || {};
    var avatar = (owner.avatar_url || (repo.owner && repo.owner.avatar_url) || '') || '';
    var name = repo.name || full.split('/')[1] || full;
    var ownerLogin = (owner.login) || full.split('/')[0] || '';
    var desc = repo.description || '这个仓库还没有填写描述 —— 点开看看它到底在做什么。';
    var topics = (repo.topics || []).slice(0, 3);
    var lang = repo.language || '';
    var license = repo.license && repo.license.spdx_id && repo.license.spdx_id !== 'NOASSERTION' ? repo.license.spdx_id : '';
    var isNew = repo.created_at && (Date.now() - new Date(repo.created_at).getTime()) < 30 * DAY && repo.stargazers_count >= 5000;
    var liveImg = repoLiveImage(repo, 640, 360);
    var cardImg = liveImg || repoPreviewImage(full);
    var ogAttr = liveImg ? ' data-og="' + esc(repoPreviewImage(full)) + '"' : '';

    var html = '<article class="repo-card" data-repo="' + esc(full) + '" style="--i:' + i + '" tabindex="0" role="button">';

    html += '<div class="card-thumb" data-act="img-open" data-src="' + esc(cardImg) + '" title="点击看大图">' +
      '<span class="thumb-ph">' +
      (avatar ? '<img class="thumb-avatar" src="' + esc(avatar) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : '') +
      '<b class="thumb-name">' + esc(full) + '</b>' +
      '<small class="thumb-cap">' + (liveImg ? 'LIVE' : 'GitHub') + '</small></span>' +
      '<img src="' + esc(cardImg) + '" alt=""' + ogAttr + ' loading="' + (i < 4 ? 'eager' : 'lazy') + '" decoding="async" referrerpolicy="no-referrer"></div>';

    html += '<div class="card-top">' +
      '<img class="avatar" src="' + esc(avatar) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' +
      '<div class="repo-title"><span class="repo-owner">' + esc(ownerLogin) + ' /</span>' +
      '<span class="repo-name" title="' + esc(full) + '">' + esc(name) + '</span></div>' +
      '<button class="fav-btn' + (isFav(full) ? ' on' : '') + '" data-fav="' + esc(full) + '" title="收藏" aria-label="收藏">' +
      '<svg class="ic"><use href="#i-bookmark"/></svg></button>' +
      '</div>';

    html += '<p class="desc">' + esc(desc) + '</p>';

    if (topics.length) {
      html += '<div class="topics">';
      topics.forEach(function (t) { html += '<span class="topic">' + esc(t) + '</span>'; });
      if ((repo.topics || []).length > 3) html += '<span class="topic more">+' + ((repo.topics || []).length - 3) + '</span>';
      html += '</div>';
    }

    html += '<div class="meta">';
    if (isNew) html += '<span class="hot-flag"><svg class="ic"><use href="#i-fire"/></svg>NEW</span>';
    if (lang) {
      html += '<span class="lang"><i class="lang-dot" style="background:' + langColor(lang) + ';color:' + langColor(lang) + '"></i>' + esc(lang) + '</span>';
    }
    html += '<span class="meta-item stars"><svg class="ic"><use href="#i-star"/></svg>' + fmtNum(repo.stargazers_count) + '</span>';
    html += '<span class="meta-item"><svg class="ic"><use href="#i-fork"/></svg>' + fmtNum(repo.forks_count) + '</span>';
    if (license) html += '<span class="meta-item">' + esc(license) + '</span>';
    html += '<span class="spacer"></span>';
    html += '<span class="meta-item">' + timeAgo(repo.pushed_at || repo.updated_at) + '</span>';
    html += '</div></article>';
    return html;
  }

  function userCard(user, i) {
    var login = user.login || '';
    return '<article class="user-card" data-user="' + esc(login) + '" style="--i:' + i + '" tabindex="0" role="button">' +
      '<div class="user-head">' +
      '<img class="avatar" src="' + esc(user.avatar_url || '') + '" alt="" loading="lazy">' +
      '<div class="user-info"><div class="user-name">' + esc(login) + '</div>' +
      '<div class="user-login">github.com/' + esc(login) + '</div></div>' +
      '<span class="user-go">仓库<svg class="ic"><use href="#i-chevron"/></svg></span>' +
      '</div></article>';
  }

  function renderResults(items, append, kind) {
    var grid = $('#results');
    if (!append) grid.innerHTML = '';
    if (!items.length && !append) {
      renderEmpty(I18N.t('没有找到匹配的项目'), I18N.t('换一个关键词，或把筛选条件放宽一点。也可以直接用 GitHub 语法，比如 language:rust stars:>2000。'));
      return;
    }
    kind = kind || state.lastKind || state.type;
    grid.classList.toggle('is-users', kind === 'users');
    var frag = document.createElement('div');
    var html = '';
    items.forEach(function (item, idx) {
      html += kind === 'users' ? userCard(item, idx) : repoCard(item, idx);
    });
    frag.innerHTML = html;
    while (frag.firstChild) grid.appendChild(frag.firstChild);
    // 有些图在挂载前就已失败，error 事件收不到，这里补一遍检查
    $$('.card-thumb > img', grid).forEach(function (im) {
      if (im.complete && im.naturalWidth === 0) hideBrokenPreview(im);
    });
    $$('.card-thumb > img[data-og]', grid).forEach(watchLiveImage);
  }

  function renderLocalList() {
    var items = state.mode === 'favorites' ? state.favorites : state.recent;
    $('#results').innerHTML = '';
    $('#hero').hidden = true;

    var title = state.mode === 'favorites' ? '我的收藏' : '最近浏览';
    $('#resultTitle').textContent = title;
    $('#resultSub').textContent = state.mode === 'favorites'
      ? (items.length ? '共 ' + items.length + ' 个仓库 · 保存在本机浏览器' : '')
      : (items.length ? '最近查看过的 ' + items.length + ' 个仓库' : '');

    if (!items.length) {
      $('#resultHead').hidden = true;
      renderEmpty(
        state.mode === 'favorites' ? '收藏夹还是空的' : '还没有浏览记录',
        state.mode === 'favorites'
          ? '在任意项目卡片上点击书签图标，就会收进这里。收藏数据只保存在本机浏览器。'
          : '点开任意项目查看详情，它就会出现在这里，方便下次继续。',
        state.mode === 'favorites' ? [{ act: 'go-home', text: '去发现项目' }] : []
      );
      updateLoadMore();
      return;
    }

    $('#resultHead').hidden = false;
    $('#randomBtn').hidden = true;
    $('#stateBox').hidden = true;
    renderResults(items, false, 'repositories');
    updateLoadMore();
  }

  /* ─────────── 搜索历史 ─────────── */
  var HISTORY_MAX = 12;

  function getSearchHistory() {
    var raw = load('searchHistory', []);
    if (!Array.isArray(raw)) return [];
    return raw.filter(function (x) { return x && typeof x.q === 'string' && x.q.trim(); })
      .map(function (x) { return { q: x.q, ts: +x.ts || 0 }; })
      .slice(0, HISTORY_MAX);
  }

  function saveSearchHistory(list) {
    state.searchHistory = list.slice(0, HISTORY_MAX);
    store('searchHistory', state.searchHistory);
  }

  function noteSearch(q) {
    q = String(q == null ? '' : q).replace(/\s+/g, ' ').trim();
    if (q.length < 2) return;
    var list = getSearchHistory();
    var now = Date.now();
    var first = list[0];
    // 连续输入产生的片段（react → react.dev）只保留最后一条，避免历史被前缀刷屏
    if (first && now - first.ts < 20000 && (q.indexOf(first.q) === 0 || first.q.indexOf(q) === 0)) {
      first.q = q;
      first.ts = now;
    } else {
      list.unshift({ q: q, ts: now });
    }
    list = list.filter(function (x, i) { return i === 0 || x.q !== q; });
    saveSearchHistory(list);
    renderSearchHistory();
  }

  function removeSearchHistory(q) {
    saveSearchHistory(getSearchHistory().filter(function (x) { return x.q !== q; }));
    renderSearchHistory();
  }

  function renderSearchHistory() {
    var panel = $('#searchHistory');
    if (!panel) return;
    var list = state.searchHistory.length ? state.searchHistory : getSearchHistory();
    state.searchHistory = list;
    if (!list.length) { panel.hidden = true; panel.innerHTML = ''; return; }
    var rows = list.map(function (x) {
      return '<div class="sh-item" role="button" tabindex="0" data-sh-q="' + esc(x.q) + '">' +
        '<svg class="ic"><use href="#i-clock"/></svg>' +
        '<span class="sh-q">' + esc(x.q) + '</span>' +
        '<button class="sh-del" data-sh-del="' + esc(x.q) + '" title="' + esc(I18N.t('删除')) + '" aria-label="' + esc(I18N.t('删除')) + '">' +
        '<svg class="ic"><use href="#i-x"/></svg></button></div>';
    }).join('');
    panel.innerHTML = '<div class="sh-head"><span class="sh-title">' + esc(I18N.t('搜索历史')) + '</span>' +
      '<button class="sh-clear" data-sh-clear>' + esc(I18N.t('清空')) + '</button></div>' +
      '<div class="sh-list">' + rows + '</div>';
  }

  function showSearchHistory() {
    var panel = $('#searchHistory');
    if (!panel) return;
    renderSearchHistory();
    if (state.searchHistory.length) panel.hidden = false;
  }

  function hideSearchHistory() {
    var panel = $('#searchHistory');
    if (panel) panel.hidden = true;
  }

  function useSearchQuery(q) {
    q = String(q || '').trim();
    if (!q) return;
    var input = $('#searchInput');
    input.value = q;
    $('#searchClear').hidden = false;
    hideSearchHistory();
    hideChatPage();
    state.q = q;
    state.mode = 'search';
    noteSearch(q);
    $('#hero').hidden = true;
    syncNav();
    if (state.ai.enabled) { aiSearch(); return; }
    resetType();
    search();
  }

  function renderEmpty(title, sub, actions) {
    var box = $('#stateBox');
    box.hidden = false;
    box.className = 'state-box';
    var btns = (actions || []).map(function (a) {
      return '<button class="ghost-btn" data-act="' + a.act + '">' + a.text + '</button>';
    }).join('');
    box.innerHTML = '<div class="st-ic"><svg class="ic"><use href="#i-inbox"/></svg></div>' +
      '<h3>' + title + '</h3><p>' + sub + '</p>' +
      (btns ? '<div class="st-btns">' + btns + '</div>' : '');
  }

  function showError(e) {
    var box = $('#stateBox');
    box.hidden = false;
    box.className = 'state-box error';
    $('#results').innerHTML = '';
    $('#loadMoreWrap').hidden = true;

    var icon = '<div class="st-ic"><svg class="ic"><use href="#i-issue"/></svg></div>';
    var html;

    if (e.kind === 'rate') {
      var resetTip = '';
      if (e.reset) {
        var mins = Math.max(1, Math.ceil(((+e.reset) * 1000 - Date.now()) / 60000));
        resetTip = '大约 ' + mins + ' 分钟后恢复。';
      }
      html = icon + '<h3>API 请求额度用完了</h3>' +
        '<p>GitHub 匿名访问限制为 <b>搜索 10 次/分钟</b>、<b>其它接口 60 次/小时</b>。' + resetTip +
        ' 配置一个只读 Token 后，搜索提升到 30 次/分钟、接口 5000 次/小时，几乎不会再遇到这个提示。</p>' +
        '<div class="st-btns"><button class="primary-btn" data-act="open-settings">配置 Token</button>' +
        '<button class="ghost-btn" data-act="retry">重试</button></div>';
    } else if (e.kind === 'network') {
      html = icon + '<h3>连不上 GitHub</h3><p>网络请求失败。如果你在国内网络环境，可能需要为 api.github.com 配置代理，或稍后再试。</p>' +
        '<div class="st-btns"><button class="ghost-btn" data-act="retry">重试</button></div>';
    } else if (e.status === 422) {
      html = icon + '<h3>查询语法有误</h3><p>GitHub 无法解析这段检索条件。检查一下引号是否成对，或改用更简单的关键词。</p>' +
        '<div class="st-btns"><button class="ghost-btn" data-act="clear-filters">重置筛选</button></div>';
    } else {
      html = icon + '<h3>请求失败</h3><p>' + esc(e.message || '未知错误') + '</p>' +
        '<div class="st-btns"><button class="ghost-btn" data-act="retry">重试</button></div>';
    }
    box.innerHTML = html;
  }

  /* ─────────── 收藏 / 最近 ─────────── */
  function isFav(full) {
    for (var i = 0; i < state.favorites.length; i++) {
      if (state.favorites[i].full_name === full) return true;
    }
    return false;
  }

  function slimRepo(repo) {
    return {
      full_name: repo.full_name,
      name: repo.name,
      description: repo.description,
      language: repo.language,
      stargazers_count: repo.stargazers_count,
      forks_count: repo.forks_count,
      topics: repo.topics,
      owner: { login: repo.owner && repo.owner.login, avatar_url: repo.owner && repo.owner.avatar_url },
      license: repo.license,
      pushed_at: repo.pushed_at,
      created_at: repo.created_at,
      html_url: repo.html_url,
      default_branch: repo.default_branch
    };
  }

  function toggleFav(repo) {
    var full = repo.full_name;
    if (!full) return;
    var idx = -1;
    for (var i = 0; i < state.favorites.length; i++) {
      if (state.favorites[i].full_name === full) { idx = i; break; }
    }
    if (idx > -1) {
      state.favorites.splice(idx, 1);
      toast('已移出收藏');
    } else {
      state.favorites.unshift(slimRepo(repo));
      toast('已加入收藏');
    }
    store('fav', state.favorites);
    renderFavCount();
    refreshFavButtons();
    if (state.mode === 'favorites') renderLocalList();
    if (state.detail && state.detail.full === full) {
      $('#drawerStar').classList.toggle('fav-on', isFav(full));
    }
  }

  function refreshFavButtons() {
    $$('[data-fav]').forEach(function (btn) {
      btn.classList.toggle('on', isFav(btn.getAttribute('data-fav')));
    });
  }

  function renderFavCount() {
    var el = $('#favCount');
    var n = state.favorites.length;
    el.hidden = n === 0;
    el.textContent = n > 99 ? '99+' : String(n);
  }

  function addRecent(repo) {
    if (!repo || !repo.full_name) return;
    var idx = -1;
    for (var i = 0; i < state.recent.length; i++) {
      if (state.recent[i].full_name === repo.full_name) { idx = i; break; }
    }
    if (idx > -1) state.recent.splice(idx, 1);
    state.recent.unshift(slimRepo(repo));
    if (state.recent.length > 24) state.recent.pop();
    store('recent', state.recent);
  }

  /* ─────────── AI 搜索 ─────────── */
  var AI_PRESETS = {
    openai: { base: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
    deepseek: { base: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
    moonshot: { base: 'https://api.moonshot.cn/v1', model: 'kimi-k2-turbo-preview' },
    ollama: { base: 'http://localhost:11434/v1', model: 'qwen2.5' }
  };

  var AI_LANGS = LANGS.concat(['Jupyter Notebook', 'Elixir', 'Scala', 'Lua', 'R', 'Perl',
    'Haskell', 'Zig', 'Objective-C', 'PowerShell', 'Assembly', 'Clojure', 'Nim']);

  // AI 产出语言跟随界面语言：提示词统一注入，避免各处再写死“中文”
  var AI_OUT_LANG_NAMES = {
    'zh-CN': 'Simplified Chinese',
    'zh-TW': 'Traditional Chinese',
    en: 'English',
    ja: 'Japanese',
    ko: 'Korean',
    fr: 'French',
    de: 'German',
    es: 'Spanish',
    ru: 'Russian',
    pt: 'Portuguese (Brazil)'
  };

  function aiOutputLang() {
    try { return (window.I18N && I18N.lang) || 'zh-CN'; } catch (e) { return 'zh-CN'; }
  }

  function aiOutputLangName() {
    return AI_OUT_LANG_NAMES[aiOutputLang()] || 'Simplified Chinese';
  }

  function aiOutputRule() {
    return '【输出语言】所有自然语言内容必须使用 ' + aiOutputLangName() + '，包括 JSON 里的 summary、reason 等说明字段；' +
      'keywords、topics 等 GitHub 检索字段仍按原规则用英文，代码、命令、URL、仓库名和专有名词保持原样。';
  }

  function withAiOutputLang(messages) {
    var out = (messages || []).map(function (m) { return { role: m.role, content: m.content }; });
    for (var i = 0; i < out.length; i++) {
      if (out[i].role === 'system') {
        out[i].content = String(out[i].content || '') + '\n\n' + aiOutputRule();
        return out;
      }
    }
    out.unshift({ role: 'system', content: aiOutputRule() });
    return out;
  }

  function aiIsCjk() {
    var l = aiOutputLang();
    return l === 'zh-CN' || l === 'zh-TW' || l === 'ja' || l === 'ko';
  }


  var AI_PLAN_PROMPT = [
    '你是 GitHub 开源项目检索助手。把用户的需求转成 GitHub Search API 的检索条件。',
    '只输出一个 JSON 对象，不要 markdown 代码块，不要任何解释。结构：',
    '{"keywords":"英文检索词","topics":[],"exclude":[],"language":"编程语言英文名或空字符串","minStars":0,"sort":"best","reason":"一句简短说明"}',
    '规则：',
    '1. keywords 放 1-3 个最核心的英文技术词（GitHub 要求所有词同时命中，词越多结果越少），用空格分隔；不要引号、不要 AND/OR、不要把整句中文直译；',
    '2. language 从 JavaScript,TypeScript,Python,Java,Go,Rust,C,C++,C#,PHP,Ruby,Swift,Kotlin,Dart,Shell,Vue 里选，判断不出就填空字符串；',
    '3. 用户强调热门、最好用、高星时 minStars 给 2000；强调小众、轻量、练手时给 0；不确定给 500；',
    '4. sort 取 best / stars / updated，用户没提就 best；',
    '5. 不要编造仓库名，不要加 archived、fork 这类额外限定；',
    '6. topics 最多 2 个 GitHub topic（全小写英文，只放辨识度高的，例如 llm、rag、agent、cli、self-hosted、chatgpt、mcp、webui），不确定就给空数组；',
    '7. exclude 最多 3 个英文单词，用来排除明显不想要的类型（例如 tutorial、awesome-list、homework、course、interview），不要排除技术名词本身；',
    '8. reason 用一句简短说明你抓到的关键需求（20 字内），语言见末尾输出语言要求。'
  ].join('\n');

  function aiConfig() {
    var c = load('ai', null) || {};
    return {
      base: String(c.base || 'https://api.openai.com/v1').replace(/\/+$/, ''),
      key: c.key || '',
      model: c.model || 'gpt-4o-mini'
    };
  }

  function saveAIConfig(cfg) { store('ai', cfg); }

  var aiLastFinish = '';

  async function aiChat(messages, opts) {
    opts = opts || {};
    messages = withAiOutputLang(messages);
    var cfg = aiConfig();
    if (!cfg.key) {
      var cfgErr = new Error('还没配置 AI 接口的 Key');
      cfgErr.kind = 'aiconfig';
      throw cfgErr;
    }

    var ctrl = null, timer = null;
    if (typeof AbortController !== 'undefined') {
      ctrl = new AbortController();
      timer = setTimeout(function () { ctrl.abort(); }, opts.timeout || 45000);
    }
    var ext = opts.signal && typeof opts.signal.addEventListener === 'function' ? opts.signal : null;
    var onExtAbort = function () { if (ctrl) ctrl.abort(); };
    if (ext) {
      if (ext.aborted) {
        if (timer) clearTimeout(timer);
        var ae0 = new Error('已取消');
        ae0.kind = 'aicancel';
        throw ae0;
      }
      ext.addEventListener('abort', onExtAbort);
    }
    var cleanup = function () {
      if (timer) clearTimeout(timer);
      if (ext) ext.removeEventListener('abort', onExtAbort);
    };

    var res;
    try {
      res = await fetch(cfg.base + '/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + cfg.key
        },
        body: JSON.stringify({
          model: cfg.model,
          messages: messages,
          temperature: opts.temperature === undefined ? 0.2 : opts.temperature,
          max_tokens: opts.maxTokens || 400,
          stream: false
        }),
        signal: ctrl ? ctrl.signal : undefined
      });
    } catch (raw) {
      cleanup();
      var wasCancel = !!(ext && ext.aborted);
      var netErr = new Error(wasCancel ? '已取消' : (raw && raw.name === 'AbortError' ? 'AI 接口响应超时' : '连不上 AI 接口'));
      netErr.kind = wasCancel ? 'aicancel' : (raw && raw.name === 'AbortError' ? 'aitimeout' : 'ainet');
      throw netErr;
    }
    cleanup();

    if (!res.ok) {
      var detail = '';
      try {
        var j = await res.json();
        detail = (j && j.error && (j.error.message || j.error.code)) || (j && j.message) || '';
      } catch (x) {}
      var httpErr = new Error(detail || ('HTTP ' + res.status));
      httpErr.status = res.status;
      httpErr.kind = 'aihttp';
      throw httpErr;
    }

    var data = await res.json();
    var choice = (data && data.choices && data.choices[0]) || {};
    var msg = choice.message || {};
    aiLastFinish = choice.finish_reason || '';
    var content = msg.content;
    if (Array.isArray(content)) {
      content = content.map(function (p) { return (p && (p.text || p.content)) || ''; }).join('');
    }
    if (!content || !String(content).trim()) {
      // 少数兼容网关把正文放在 text / output 字段
      content = choice.text || (data && (data.output_text || data.output)) || '';
    }
    if (!content || !String(content).trim()) {
      var emptyErr = new Error('AI 返回了空内容');
      var reasoning = msg.reasoning_content || msg.reasoning;
      if (aiLastFinish === 'length') emptyErr.kind = 'ailength';
      else if (aiLastFinish === 'content_filter') emptyErr.kind = 'aifilter';
      else if (reasoning && String(reasoning).trim()) emptyErr.kind = 'aireason';
      else emptyErr.kind = 'aiempty';
      throw emptyErr;
    }
    return String(content);
  }

  // 流式对话：边收边回调（onDelta(piece, whole)），返回完整文本
  // 网关不支持 SSE 时自动退回一次性返回，行为保持一致
  async function aiChatStream(messages, opts, onDelta) {
    opts = opts || {};
    messages = withAiOutputLang(messages);
    var cfg = aiConfig();
    if (!cfg.key) {
      var cfgErr2 = new Error('还没配置 AI 接口的 Key');
      cfgErr2.kind = 'aiconfig';
      throw cfgErr2;
    }

    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, opts.timeout || 90000) : null;
    var ext = opts.signal && typeof opts.signal.addEventListener === 'function' ? opts.signal : null;
    var onExtAbort = function () { if (ctrl) ctrl.abort(); };
    if (ext) {
      if (ext.aborted) {
        if (timer) clearTimeout(timer);
        var ac0 = new Error('已取消');
        ac0.kind = 'aicancel';
        throw ac0;
      }
      ext.addEventListener('abort', onExtAbort);
    }
    function cleanup() {
      if (timer) clearTimeout(timer);
      if (ext) ext.removeEventListener('abort', onExtAbort);
    }
    function netError(raw) {
      var wasCancel = !!(ext && ext.aborted);
      var err = new Error(wasCancel ? '已取消' : (raw && raw.name === 'AbortError' ? 'AI 接口响应超时' : '连不上 AI 接口'));
      err.kind = wasCancel ? 'aicancel' : (raw && raw.name === 'AbortError' ? 'aitimeout' : 'ainet');
      return err;
    }

    var res;
    try {
      res = await fetch(cfg.base + '/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + cfg.key,
          'Accept': 'text/event-stream'
        },
        body: JSON.stringify({
          model: cfg.model,
          messages: messages,
          temperature: opts.temperature === undefined ? 0.2 : opts.temperature,
          max_tokens: opts.maxTokens || 800,
          stream: true
        }),
        signal: ctrl ? ctrl.signal : undefined
      });
    } catch (raw) {
      cleanup();
      throw netError(raw);
    }

    if (!res.ok) {
      cleanup();
      var detail = '';
      try {
        var j = await res.json();
        detail = (j && j.error && (j.error.message || j.error.code)) || (j && j.message) || '';
      } catch (x) {}
      var httpErr = new Error(detail || ('HTTP ' + res.status));
      httpErr.status = res.status;
      httpErr.kind = 'aihttp';
      throw httpErr;
    }

    var ctype = (res.headers.get('content-type') || '').toLowerCase();
    if (ctype.indexOf('text/event-stream') < 0 || !res.body) {
      // 不支持流式的网关：整包读回来再一次性给
      cleanup();
      var data = await res.json();
      var choice = (data && data.choices && data.choices[0]) || {};
      var msg = choice.message || {};
      aiLastFinish = choice.finish_reason || '';
      var content = msg.content;
      if (Array.isArray(content)) content = content.map(function (p) { return (p && (p.text || p.content)) || ''; }).join('');
      if (!content) content = choice.text || '';
      content = String(content || '');
      if (!content.trim()) {
        var em0 = new Error('AI 返回了空内容');
        em0.kind = aiLastFinish === 'length' ? 'ailength' : 'aiempty';
        throw em0;
      }
      if (onDelta) onDelta(content, content);
      return content;
    }

    var reader = res.body.getReader();
    var dec = new TextDecoder('utf-8');
    var buf = '', acc = '', finish = '', done = false;

    function handleLine(line) {
      var raw2 = line.replace(/\r$/, '');
      if (!raw2) return;
      if (raw2.charAt(0) === ':') return;               // 注释心跳
      if (raw2.indexOf('data:') !== 0) return;
      var payload = raw2.slice(5).trim();
      if (!payload) return;
      if (payload === '[DONE]') { done = true; return; }
      var obj = null;
      try { obj = JSON.parse(payload); } catch (x) { return; }
      var ch = (obj && obj.choices && obj.choices[0]) || {};
      if (ch.finish_reason) finish = ch.finish_reason;
      var dd = ch.delta || {};
      var piece = dd.content;
      if (Array.isArray(piece)) piece = piece.map(function (p) { return (p && (p.text || p.content)) || ''; }).join('');
      if (!piece) piece = dd.text || '';
      if (piece) {
        acc += piece;
        if (onDelta) onDelta(piece, acc);
      }
    }

    try {
      while (!done) {
        var chunk = await reader.read();
        if (chunk.done) break;
        buf += dec.decode(chunk.value, { stream: true });
        var nl;
        while (!done && (nl = buf.indexOf('\n')) >= 0) {
          var line = buf.slice(0, nl);
          buf = buf.slice(nl + 1);
          handleLine(line);
        }
      }
      buf += dec.decode();
      if (!done && buf.trim()) handleLine(buf);
    } catch (raw) {
      cleanup();
      // 已经收到一部分就不整段丢弃，直接把收下的返回
      if (acc.trim()) { aiLastFinish = finish || 'stop'; return acc; }
      throw netError(raw);
    }
    cleanup();

    aiLastFinish = finish || 'stop';
    if (!acc.trim()) {
      var em1 = new Error('AI 返回了空内容');
      em1.kind = aiLastFinish === 'length' ? 'ailength' : 'aiempty';
      throw em1;
    }
    return acc;
  }

  function extractJSON(text) {
    if (!text) return null;
    var s = String(text).trim()
      .replace(/^```(?:json|JSON)?\s*/i, '')
      .replace(/```\s*$/i, '').trim();
    var start = s.search(/[\[{]/);
    if (start < 0) return null;
    var end = Math.max(s.lastIndexOf('}'), s.lastIndexOf(']'));
    if (end <= start) return null;
    var body = s.slice(start, end + 1);
    try { return JSON.parse(body); } catch (e) {}
    try { return JSON.parse(body.replace(/,\s*([}\]])/g, '$1')); } catch (e2) {}
    return null;
  }

  function matchLang(v) {
    if (!v) return '';
    var s = String(v).trim().toLowerCase();
    for (var i = 0; i < AI_LANGS.length; i++) {
      if (AI_LANGS[i].toLowerCase() === s) return AI_LANGS[i];
    }
    return '';
  }

  function normalizePlan(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var kw = String(raw.keywords || '').replace(/["'`]/g, '').replace(/\s+/g, ' ').trim();
    if (!kw) return null;
    var minStars = parseInt(raw.minStars, 10);
    if (isNaN(minStars) || minStars < 0) minStars = 0;
    if (minStars > 100000) minStars = 100000;
    var sort = ['best', 'stars', 'updated'].indexOf(raw.sort) > -1 ? raw.sort : 'best';

    var topics = [];
    if (Array.isArray(raw.topics)) {
      raw.topics.forEach(function (t) {
        t = String(t || '').toLowerCase().trim().replace(/[^a-z0-9-]/g, '');
        if (t && t.length < 30 && topics.indexOf(t) < 0 && topics.length < 2) topics.push(t);
      });
    }
    var exclude = [];
    if (Array.isArray(raw.exclude)) {
      raw.exclude.forEach(function (w) {
        w = String(w || '').toLowerCase().trim().replace(/[^a-z0-9+#.-]/g, '');
        if (w && w.length > 1 && exclude.indexOf(w) < 0 && exclude.length < 3) exclude.push(w);
      });
    }

    return {
      keywords: truncate(kw, 100),
      topics: topics,
      exclude: exclude,
      language: matchLang(raw.language),
      minStars: minStars,
      sort: sort,
      reason: truncate(String(raw.reason || '').replace(/\s+/g, ' ').trim(), 60)
    };
  }

  function aiErrorMessage(e) {
    if (!e) return '未知错误';
    if (e.kind === 'aiconfig') return '还没有配置 AI 接口，先填 API 地址和 Key。';
    if (e.kind === 'ainet') return '连不上 AI 接口。检查地址是否正确、网络是否可达，以及服务商是否允许浏览器直连（CORS）。';
    if (e.kind === 'aitimeout') return 'AI 接口太久没有响应，换一个更快的中转或稍后重试。';
    if (e.status === 401) return 'API Key 无效或已过期（401）。';
    if (e.status === 402) return '账户额度不足（402）。';
    if (e.status === 403) return '请求被拒绝（403）。检查 Key 权限、模型是否开通，或中转地址是否要求额外鉴权。';
    if (e.status === 404) return '接口地址或模型名不存在（404）。OpenAI 兼容地址通常以 /v1 结尾。';
    if (e.status === 429) return 'AI 接口被限流了（429），等一会儿再试。';
    if (e.kind === 'aiparse') return 'AI 返回的内容不是可用的检索条件，换个说法或重试。';
    if (e.kind === 'ailength') return '译文被输出长度上限截断了，换一个上下文更大的模型，或把模型输出上限调高。';
    if (e.kind === 'aifilter') return '模型拒答了这段内容（内容过滤）。换一个模型再试。';
    if (e.kind === 'aireason') return '模型只返回了思考过程，没有正文。换成非思考型模型（如 gpt-4o-mini / deepseek-chat）。';
    if (e.kind === 'aishort') return '模型只翻了一部分就停了。换一个更稳的模型，或点「补翻失败段」再试。';
    if (e.kind === 'aicancel') return '已取消。';
    if (e.kind === 'aiempty') return 'AI 返回了空内容。多半是模型不认这个请求或被截断，换模型再试。';
    return e.message || 'AI 请求失败';
  }

  function renderAIBanner(plan, summary) {
    var el = $('#aiBanner');
    if (!el) return;
    if (!plan) {
      el.hidden = true;
      el.className = 'ai-banner';
      el.innerHTML = '';
      return;
    }
    el.hidden = false;

    if (plan.loading) {
      el.className = 'ai-banner loading';
      el.innerHTML =
        '<span class="ai-badge"><svg class="ic"><use href="#i-spark"/></svg>AI</span>' +
        '<div class="ai-banner-main"><p>正在理解你的需求…</p>' +
        '<small>把「' + esc(truncate(plan.text, 42)) + '」翻译成 GitHub 检索条件</small></div>';
      return;
    }

    el.className = 'ai-banner';
    function chip(kind, text, attrs, title) {
      return '<span class="ai-chip" data-ai-drop="' + kind + '"' + (attrs || '') +
        ' title="' + esc(title || '点击移除这个条件，立即重搜') + '">' + text +
        '<svg class="ic chip-x"><use href="#i-x"/></svg></span>';
    }

    var chips = [];
    if (plan.keywords) {
      chips.push('<span class="ai-chip" data-ai-kw="1" title="拿这个关键词去做普通搜索，自己再改">' +
        esc(plan.keywords) + '<svg class="ic chip-x"><use href="#i-search"/></svg></span>');
    }
    (plan.topics || []).forEach(function (t) {
      chips.push(chip('topic', 'topic:' + esc(t), ' data-topic="' + esc(t) + '"', '移除 topic:' + t));
    });
    (plan.exclude || []).forEach(function (w) {
      chips.push(chip('exclude', '排除 ' + esc(w), ' data-word="' + esc(w) + '"', '不再排除 ' + w));
    });
    if (plan.language) chips.push(chip('lang', esc(plan.language), '', '不限定语言'));
    var starVal = plan.relaxed2 ? 0 : (plan.relaxed ? 100 : plan.minStars);
    if (starVal) chips.push(chip('stars', '★ ≥ ' + fmtNum(starVal), '', '取消星标门槛'));
    if (plan.sort === 'stars') chips.push(chip('sort', '按星标排序', '', '改回最佳匹配'));
    if (plan.sort === 'updated') chips.push(chip('sort', '按更新排序', '', '改回最佳匹配'));

    var relaxNote = '';
    if (plan.relaxed2) relaxNote = '两次放宽都没结果，已放开星标与语言，只留 1 个关键词再试';
    else if (plan.relaxed) relaxNote = '原条件没有结果，已自动放宽关键词与星标';

    el.innerHTML =
      '<span class="ai-badge"><svg class="ic"><use href="#i-spark"/></svg>AI 理解</span>' +
      '<div class="ai-banner-main"><p>' + chips.join('') + '</p>' +
      '<small>' + esc(plan.reason || '已把你的描述转成检索条件') +
      (plan.cached ? ' · 复用上次结果' : '') + '</small>' +
      (relaxNote ? '<small style="color:var(--accent)">' + esc(relaxNote) + '</small>' : '') +
      (summary ? '<small class="ai-summary" style="color:var(--accent)">AI 总结：' + esc(summary) + '</small>' : '') +
      '</div>' +
      '<div class="ai-banner-actions">' +
      '<button class="ghost-btn" data-ai-act="rerun">重新理解</button>' +
      '<button class="ghost-btn" data-ai-act="rank">AI 精选前 5</button>' +
      '<button class="ghost-btn" data-ai-act="plain">改用关键词</button>' +
      '</div>';
  }

  function renderAIError(e) {
    renderAIBanner(null);
    $('#results').innerHTML = '';
    $('#resultHead').hidden = true;
    $('#loadMoreWrap').hidden = true;
    var box = $('#stateBox');
    box.hidden = false;
    box.className = 'state-box error';
    box.innerHTML = '<div class="st-ic"><svg class="ic"><use href="#i-spark"/></svg></div>' +
      '<h3>AI 没能完成这次搜索</h3>' +
      '<p>' + esc(aiErrorMessage(e)) + '</p>' +
      '<div class="st-btns">' +
      '<button class="primary-btn" data-ai-act="retry">重试</button>' +
      '<button class="ghost-btn" data-ai-act="openai">打开 AI 设置</button>' +
      '<button class="ghost-btn" data-ai-act="plain">改用关键词搜索</button>' +
      '</div>';
    setBusy(false);
  }

  /* AI 理解结果缓存：同一句话 + 同样的筛选偏好，24 小时内不重复烧 token */
  var PLAN_PREFIX = 'ug:plan:';
  function planCacheKey(text) {
    return PLAN_PREFIX + hashStr(text + '|' + (state.lang || '') + '|' + (state.stars || '') + '|' + aiOutputLang());
  }
  function planCacheGet(text) {
    var key = planCacheKey(text);
    var o = lsGet(key);
    if (!o || !o.plan || !o.plan.keywords) return null;
    if (Date.now() - (o.t || 0) > DAY) {
      try { localStorage.removeItem(key); } catch (e) {}
      return null;
    }
    return o.plan;
  }
  function planCacheSet(text, plan) {
    var copy = JSON.parse(JSON.stringify(plan));
    delete copy.cached;
    delete copy.relaxed;
    delete copy.relaxed2;
    lsSet(planCacheKey(text), { t: Date.now(), plan: copy });
    lsTrim(PLAN_PREFIX, 20);
  }

  async function aiSearch() {
    var text = $('#searchInput').value.trim();
    if (!text) { goHome(); return; }

    var cfg = aiConfig();
    if (!cfg.key) {
      openSettings('ai');
      toast('先配置 AI 接口和 Key，再让 AI 帮你找项目', true);
      return;
    }
    if (state.ai.busy) return;
    state.ai.busy = true;

    state.q = text;
    state.mode = 'search';
    state.type = 'repositories';
    resetType();
    state.ai.plan = null;
    state.ai.ranking = null;
    state.page = 1;
    $('#hero').hidden = true;
    $('#resultHead').hidden = true;
    $('#results').innerHTML = '';
    $('#stateBox').hidden = true;
    $('#loadMoreWrap').hidden = true;
    renderSkeleton();
    renderAIBanner({ loading: true, text: text });
    syncNav();
    setBusy(true);

    try {
      var plan = planCacheGet(text);
      if (plan) {
        plan.cached = true;
        plan.relaxed = false;
        plan.relaxed2 = false;
        toast('这句话刚搜过，直接复用上次的理解结果');
      } else {
        var content = await aiChat([
          { role: 'system', content: AI_PLAN_PROMPT },
          { role: 'user', content: '用户需求：' + text + '\n当前偏好：语言=' + (state.lang || '不限') + '；星标=' + (state.stars ? '大于 ' + state.stars : '不限') }
        ], { temperature: 0.15, maxTokens: 320 });

        plan = normalizePlan(extractJSON(content));
        if (!plan) {
          var pe = new Error('AI 没有给出可用的检索条件');
          pe.kind = 'aiparse';
          throw pe;
        }
        planCacheSet(text, plan);
      }
      state.ai.plan = plan;

      if (plan.sort && plan.sort !== state.sort) {
        state.sort = plan.sort;
        $('#fSort').value = plan.sort;
      }
      refreshFilterUI();
      renderAIBanner(plan);
      await search({ reset: true });
    } catch (e) {
      renderAIError(e);
    } finally {
      state.ai.busy = false;
      setBusy(false);
    }
  }

  async function aiRank() {
    if (!state.items.length) { toast('还没有结果可以精选', true); return; }
    var cfg = aiConfig();
    if (!cfg.key) {
      openSettings('ai');
      toast('先配置 AI 接口', true);
      return;
    }
    if (state.ai.rankBusy) return;
    state.ai.rankBusy = true;
    toast('AI 正在挑最合适的项目…');

    var n = Math.min(state.items.length, 12);
    var lines = state.items.slice(0, n).map(function (r, i) {
      return (i + 1) + '. ' + r.full_name + ' | ' + (r.language || '-') + ' | ' +
        r.stargazers_count + '★ | ' + truncate(String(r.description || '').replace(/\n/g, ' '), 80);
    }).join('\n');

    try {
      var content = await aiChat([
        { role: 'system', content: '你是开源项目推荐专家。只输出 JSON，不要解释，不要 markdown。' },
        {
          role: 'user',
          content: '用户需求：' + state.q + '\n\n候选仓库（编号. 全名 | 语言 | 星标 | 描述）：\n' + lines +
            '\n\n从候选中选出最符合需求的 5 个，无关的不要选，不足 5 个就少选。' +
            '只输出：{"summary":"这批结果的一句话总结，30字内","picks":[{"n":编号数字,"reason":"为什么合适，20字内"}]}'
        }
      ], { temperature: 0.2, maxTokens: 360 });

      var data = extractJSON(content);
      var picks = (data && Array.isArray(data.picks)) ? data.picks : [];
      if (!picks.length) throw new Error('AI 没有从结果里选出项目');

      var count = renderAIRanking(picks, state.ai.plan || {}, data.summary);
      if (count) toast('AI 选出了 ' + count + ' 个推荐');
      else toast('AI 的推荐和当前结果对不上，再试一次', true);
    } catch (e) {
      toast(aiErrorMessage(e), true);
    } finally {
      state.ai.rankBusy = false;
    }
  }

  function renderAIRanking(picks, plan, summary) {
    $$('.repo-card').forEach(function (c) {
      c.classList.remove('is-ai-pick');
      var old = c.querySelector('.ai-reason');
      if (old) old.parentNode.removeChild(old);
    });

    var reasonByRepo = {};
    picks.forEach(function (p) {
      var idx = Number(p && p.n) - 1;
      var repo = state.items[idx];
      if (repo && p.reason) reasonByRepo[repo.full_name] = String(p.reason);
    });

    var rank = 0;
    $$('.repo-card').forEach(function (card) {
      var full = card.getAttribute('data-repo');
      if (!reasonByRepo[full]) return;
      rank += 1;
      card.classList.add('is-ai-pick');
      var box = document.createElement('div');
      box.className = 'ai-reason';
      box.innerHTML = '<span class="ai-rank">AI ' + rank + '</span><span>' + esc(reasonByRepo[full]) + '</span>';
      card.appendChild(box);
    });

    if (summary) {
      renderAIBanner(plan, summary);
    }
    return rank;
  }

  function toggleAI(force, silent) {
    state.ai.enabled = (force === undefined) ? !state.ai.enabled : !!force;
    store('aiOn', state.ai.enabled);

    if (!state.ai.enabled) {
      state.ai.plan = null;
      state.ai.ranking = null;
      renderAIBanner(null);
    }
    applyAIUI();

    if (state.ai.enabled) {
      var cfg = aiConfig();
      if (!cfg.key && !silent) {
        openSettings('ai');
        toast('已开启 AI 搜索，先填好接口地址和 Key', true);
        return;
      }
      if (!silent) toast('AI 搜索已开启：用一句话描述你要找什么');
      var input = $('#searchInput');
      if (input) input.focus();
    } else if (!silent) {
      toast('AI 搜索已关闭，回到关键词模式');
    }
  }

  function applyAIUI() {
    var toggle = $('#aiToggle');
    if (toggle) toggle.classList.toggle('on', state.ai.enabled);
    var input = $('#searchInput');
    if (!input) return;
    input.placeholder = I18N.t(state.ai.enabled
      ? '用一句话描述你要找的项目，例如「能本地部署的中文大模型」'
      : (window.innerWidth < 720 ? '搜索仓库或用户…' : '搜索仓库 / 用户，或直接写 GitHub 语法：language:go stars:>1000'));
  }

  async function testAIConnection() {
    var btn = $('#aiTest');
    var base = $('#aiBase').value.trim() || 'https://api.openai.com/v1';
    var key = $('#aiKey').value.trim();
    var model = $('#aiModel').value.trim() || 'gpt-4o-mini';

    if (!key) { toast('先填写 API Key', true); return; }
    var label = btn.textContent;
    btn.disabled = true;
    btn.textContent = '测试中…';
    try {
      saveAIConfig({ base: base, key: key, model: model });
      var out = await aiChat([{ role: 'user', content: '只回复两个字母：OK' }], { maxTokens: 16, temperature: 0 });
      toast('连接成功 · ' + truncate(out.replace(/\s+/g, ' ').trim(), 14));
    } catch (e) {
      toast(aiErrorMessage(e), true);
    } finally {
      btn.disabled = false;
      btn.textContent = label || '测试连接';
    }
  }

  async function testToken() {
    var btn = $('#tokenTest');
    var msg = $('#tokenTestMsg');
    if (!btn || !msg) return;
    var token = ($('#tokenInput') && $('#tokenInput').value || '').trim();
    var label = btn.textContent;
    btn.disabled = true;
    btn.textContent = I18N.t('测试中…');
    msg.hidden = false;
    msg.className = 'token-test-msg';
    msg.textContent = I18N.t('测试中…');
    try {
      var headers = { 'Accept': 'application/vnd.github+json' };
      if (token) headers.Authorization = 'Bearer ' + token;
      var res = await fetch('https://api.github.com/rate_limit?_=' + Date.now(), { headers: headers, cache: 'no-store' });
      if (res.status === 401 || res.status === 403) {
        msg.className = 'token-test-msg err';
        msg.textContent = I18N.t('无效或已过期（401）');
        return;
      }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var data = await res.json();
      var c = data.resources.core;
      var s = data.resources.search;
      msg.className = 'token-test-msg ok';
      msg.textContent = (token ? I18N.t('有效') : I18N.t('匿名')) +
        ' · core ' + c.remaining + '/' + c.limit + ' · search ' + s.remaining + '/' + s.limit;
    } catch (e) {
      msg.className = 'token-test-msg err';
      msg.textContent = I18N.t('网络错误');
    } finally {
      btn.disabled = false;
      btn.textContent = label || I18N.t('测试 Token');
    }
  }

  /* ─────────── AI 助手（项目总结 + 项目问答，独立一页）─────────── */
  var SUM_PREFIX = 'ug:sum2:';     // 换前缀，旧的四行总结缓存直接作废
  var SUM_TTL = 7 * DAY;
  var SUM_LIMIT = 18000;           // 总结读的 README 上限，基本等于整篇
  var QA_LIMIT = 16000;            // 问答喂给模型的 README 上限
  var QA_MAX_HISTORY = 10;         // 多轮对话回带的条数
  var SUM_PROMPT = [
    '你是资深开源项目分析助手。根据给出的仓库元信息和 README 全文，用指定的输出语言写一份紧凑的项目说明。',
    '硬性篇幅：中日韩语言不超过 500 字，其他语言不超过约 1200 个字符（标点也算），宁短勿长；信息不够就少写，绝不注水、不重复。',
    '按下面六个部分组织，每节用 Markdown 三级标题（###）；标题也要用输出语言自行命名，不要照抄下面这些说明词：',
    '1) 项目定位 —— 项目解决什么问题、属于哪一类（库 / 工具 / 框架 / 应用 / 学习资料）',
    '2) 核心功能 —— 最值得用的 2–4 条，命令能照抄就写进代码块',
    '3) 怎么用 —— 从零跑起来的最短路径，一两行命令即可',
    '4) 技术栈与结构 —— 主语言、关键依赖、有没有平台/版本要求',
    '5) 适合谁 —— 什么场景、什么水平的人适合；什么情况下别用',
    '6) 注意 —— 门槛、已知限制、许可证、维护状态里最要紧的一条',
    '要求：只依据给出的材料，材料里没有的不要编；确实缺信息就用输出语言说明资料未提及；不要开场白、不要结尾总结句；直接输出正文。'
  ].join('\n');

  var QA_PROMPT = [
    '你是这个开源项目的答疑助手，只依据下面提供的《项目资料》回答问题。',
    '规则：',
    '1. 资料里有的，直接、具体地回答；命令、路径、参数、版本号能原样引用就原样引用；',
    '2. 资料里没有的，明确用输出语言说明资料中没有提到，可以补一句建议看 wiki / issue，绝不编造；',
    '3. 用指定的输出语言；答案简洁，条目多就用列表，需要命令就用代码块；',
    '4. 涉及对比、优劣、维护状态时，只说资料能支撑的部分；不评价作者、不揣测动机。'
  ].join('\n');

  // 清掉旧版四行总结缓存，避免点进 AI 页看到过期文案
  (function purgeOldSum() {
    try {
      var kill = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('ug:sum:') === 0) kill.push(k);
      }
      kill.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
  })();

  function sumCacheKey(full, sig) { return SUM_PREFIX + full + ':' + hashStr(sig) + ':' + aiOutputLang(); }

  function repoPreviewImage(full) {
    return 'https://opengraph.githubassets.com/1/' + full;
  }

  // 项目主页在线运行截图；没有主页或主页就是 GitHub 仓库页时退回仓库卡
  function repoLiveImage(repo, w, h) {
    var home = repo && repo.homepage ? String(repo.homepage).trim() : '';
    if (!/^https?:\/\//i.test(home)) return '';
    if (/^https?:\/\/(www\.)?github\.com\//i.test(home)) return '';
    return 'https://image.thum.io/get/width/' + w + '/crop/' + h + '/noanimate/' + home;
  }

  // README 正文取前 limit 字，附带是否被截断
  function readmeBody(d, limit) {
    var t = (d && d.readme && d.readme.text) || '';
    if (!t) return { text: '', cut: false };
    return { text: t.slice(0, limit), cut: t.length > limit };
  }

  // 仓库元信息，总结和问答共用
  function metaBlock(d) {
    var repo = (d && d.repo) || {};
    var langs = d && d.languages;
    var langLine = '';
    if (langs) {
      var keys = Object.keys(langs), total = 0;
      keys.forEach(function (k) { total += langs[k]; });
      langLine = keys.slice(0, 8).map(function (k) {
        return k + (total ? ' ' + ((langs[k] / total) * 100).toFixed(1) + '%' : '');
      }).join(' / ');
    }
    var lines = [
      '仓库：' + d.full,
      '地址：' + (repo.html_url || ('https://github.com/' + d.full)),
      '描述：' + (repo.description || '（作者没写描述）'),
      '主页：' + (repo.homepage || '（无）'),
      '主语言：' + (repo.language || '未标注'),
      '语言构成：' + (langLine || '未获取'),
      'Stars / Forks / Issues：' + (repo.stargazers_count || 0) + ' / ' + (repo.forks_count || 0) + ' / ' + (repo.open_issues_count || 0),
      'Topics：' + ((repo.topics || []).join(', ') || '无'),
      '许可证：' + ((repo.license && (repo.license.spdx_id || repo.license.name)) || '未标注'),
      '默认分支：' + (repo.default_branch || 'main') + ' · 创建：' + (repo.created_at || '未知') + ' · 最后推送：' + (repo.pushed_at || '未知'),
      '状态：' + (repo.archived ? '已归档（不再维护）' : '未归档')
    ];
    if (d.contributors && d.contributors.length) {
      lines.push('主要贡献者：' + d.contributors.slice(0, 8).map(function (c) {
        return c.login + '(' + c.contributions + ')';
      }).join(', '));
    }
    if (d.releases && d.releases.length) {
      lines.push('最近发布：' + d.releases.slice(0, 5).map(function (r) {
        return (r.tag_name || r.name || '') + (r.published_at ? '（' + String(r.published_at).slice(0, 10) + '）' : '');
      }).join(' / '));
    }
    return lines.join('\n');
  }

  function projectContext(d) {
    var rd = readmeBody(d, QA_LIMIT);
    return metaBlock(d) + '\n\nREADME 全文' + (rd.cut ? '（过长，这里只给前 ' + QA_LIMIT + ' 字）' : '') + '：\n' +
      (rd.text || '（README 没取到）');
  }

  function sumHTML(d) {
    var sum = d && d.sum;
    var cfg = aiConfig();
    if (!cfg.key) {
      return '<div class="sum-card off"><div class="sum-head"><span class="sum-tag">AI 项目总结</span>' +
        '<span class="sum-sub">配好 AI 接口后，这页会把整个项目讲清楚</span>' +
        '<span class="spacer"></span><button class="ghost-btn tr-btn" data-act="tr-settings">去配置</button></div></div>';
    }
    if (!sum || sum.status === 'loading') {
      var partial = (sum && sum.md) || '';
      return '<div class="sum-card loading"><div class="sum-head"><span class="sum-spin"></span>' +
        '<span class="sum-tag">AI 项目总结</span>' +
        '<span class="sum-sub">' + (partial ? '正在生成 · 已 ' + partial.length + ' 字' : '正在通读 README 全文…') + '</span></div>' +
        (partial ? '<div class="sum-body md streaming">' +
          MiniMark.render(partial, { full: d.full, branch: d.repo && d.repo.default_branch }) + '</div>' : '') +
        '</div>';
    }
    if (sum.status === 'error') {
      return '<div class="sum-card off"><div class="sum-head"><span class="sum-tag">AI 项目总结</span>' +
        '<span class="sum-sub">' + esc(sum.msg || '总结失败') + '</span>' +
        '<span class="spacer"></span><button class="ghost-btn tr-btn" data-act="sum-redo">重试</button></div></div>';
    }
    return '<div class="sum-card"><div class="sum-head"><span class="sum-tag">AI 项目总结</span>' +
      '<span class="sum-sub">' + (sum.cached ? '本地缓存' : '刚生成') + (sum.md ? ' · ' + sum.md.length + ' 字' : '') +
      (sum.clipped ? '（已按篇幅上限截断）' : '') + '</span>' +
      '<span class="spacer"></span>' +
      '<button class="ghost-btn tr-btn" data-act="sum-copy">复制</button>' +
      '<button class="ghost-btn tr-btn" data-act="sum-redo">重新总结</button></div>' +
      '<div class="sum-body md">' + (sum.html || MiniMark.render(sum.md || '', { full: d.full, branch: d.repo && d.repo.default_branch })) + '</div>' +
      '</div>';
  }

  // 只换总结那一块，别把用户正在输入的问题清掉
  function refreshSumUI(d) {
    var box = document.getElementById('sumBox');
    if (box && state.detail === d) { box.innerHTML = sumHTML(d); return; }
    if (state.detail === d && state.detail.tab !== 'ai') return;  // 不在这一页就别重渲染整页
    renderDrawerTab();
  }

  // 轻量节流：流式输出时别每一小段都重排一遍页面
  function throttle(fn, ms) {
    var last = 0, timer = null;
    return function () {
      var now = Date.now();
      if (now - last >= ms) {
        last = now;
        if (timer) { clearTimeout(timer); timer = null; }
        fn();
      } else if (!timer) {
        timer = setTimeout(function () {
          timer = null;
          last = Date.now();
          fn();
        }, ms - (now - last));
      }
    };
  }

  // 总结上限按语言区分：中日韩 500 字，其他语言留足 1200 字符
  function sumMaxChars() { return aiIsCjk() ? 500 : 1200; }

  function clipSummary(md) {
    var s = String(md || '');
    var max = sumMaxChars();
    if (s.length <= max) return s;
    var cutAt = max;
    var tail = s.slice(0, cutAt);
    var stop = Math.max(tail.lastIndexOf('。'), tail.lastIndexOf('！'), tail.lastIndexOf('？'),
      tail.lastIndexOf('；'), tail.lastIndexOf('.'), tail.lastIndexOf('!'), tail.lastIndexOf('?'));
    if (stop > max - 80) cutAt = stop + 1;
    return s.slice(0, cutAt).replace(/\s+$/, '') + '…';
  }

  function loadSummary(full, force) {
    var d = state.detail;
    if (!d || d.full !== full) return;
    var cfg = aiConfig();
    if (!cfg.key) {
      d.sum = null;
      refreshSumUI(d);
      return;
    }
    if (!force && d.sum && d.sum.status !== 'error') return;

    var repo = d.repo || {};
    var rd = readmeBody(d, SUM_LIMIT);
    var sig = 'v3|' + (repo.description || '') + '|' + (repo.pushed_at || '') + '|' + hashStr(rd.text.slice(0, 3000));
    var key = sumCacheKey(full, sig);

    if (!force) {
      var hit = lsGet(key);
      if (hit && hit.t && Date.now() - hit.t < SUM_TTL && hit.md) {
        d.sum = { status: 'done', md: hit.md, cached: true, lang: aiOutputLang() };
        refreshSumUI(d);
        return;
      }
    } else {
      try { localStorage.removeItem(key); } catch (e) {}
    }

    var content = metaBlock(d) + '\n\nREADME 全文' + (rd.cut ? '（过长，这里只给前 ' + SUM_LIMIT + ' 字）' : '') + '：\n' +
      (rd.text || '（README 没取到，只能依据上面的元信息）');

    var token = { status: 'loading', md: '', lang: aiOutputLang() };
    d.sum = token;
    refreshSumUI(d);

    var paint = throttle(function () {
      if (state.detail !== d || d.sum !== token) return;
      refreshSumUI(d);
    }, 160);

    aiChatStream([
      { role: 'system', content: SUM_PROMPT },
      { role: 'user', content: content }
    ], { temperature: 0.25, maxTokens: 1000, timeout: 90000 }, function (piece, whole) {
      // 边流边显示，超过上限就先截着显示，避免最后一下明显往回缩
      token.md = whole.length > sumMaxChars() ? whole.slice(0, sumMaxChars()) : whole;
      paint();
    }).then(function (out) {
      if (state.detail !== d || !d.repo || d.sum !== token) return;
      var raw = stripFence(out).trim();
      var md = clipSummary(raw);
      if (!md) {
        d.sum = { status: 'error', msg: '模型返回为空，点重试或换个模型' };
        refreshSumUI(d);
        return;
      }
      d.sum = { status: 'done', md: md, cached: false, clipped: raw.length > md.length, lang: token.lang };
      lsSet(key, { t: Date.now(), md: md });
      lsTrim(SUM_PREFIX, 20);
      refreshSumUI(d);
    }).catch(function (e) {
      if (state.detail !== d || !d.repo || d.sum !== token) return;
      if (e && e.kind === 'aicancel') { d.sum = null; refreshSumUI(d); return; }
      d.sum = { status: 'error', msg: aiErrorMessage(e) };
      refreshSumUI(d);
    });
  }

  /* ─────────── 项目问答 ─────────── */
  var QA_CHIPS = ['怎么安装跑起来', '适合新手吗', '能商用吗', '核心功能有哪些'];

  function qaMessagesHTML(d) {
    var qa = d.qa || [];
    if (!qa.length) {
      var chips = '';
      QA_CHIPS.forEach(function (c) {
        chips += '<button class="qa-chip" data-act="qa-ask" data-q="' + esc(c) + '">' + esc(c) + '</button>';
      });
      return '<div class="qa-empty">想了解什么就直接问：怎么跑起来、能不能商用、某个功能怎么配、和同类项目的取舍……' +
        '<div class="qa-chips">' + chips + '</div></div>';
    }
    return qa.map(function (m) {
      if (m.role === 'user') {
        return '<div class="qa-msg me"><div class="qa-bub">' + esc(m.content) + '</div></div>';
      }
      if (m.pending) {
        if (m.md) {
          return '<div class="qa-msg ai"><div class="qa-bub md streaming">' +
            MiniMark.render(m.md, { full: d.full, branch: d.repo && d.repo.default_branch }) + '</div></div>';
        }
        return '<div class="qa-msg ai"><div class="qa-bub typing"><span class="sum-spin"></span>正在读项目资料…</div></div>';
      }
      if (m.error) {
        return '<div class="qa-msg ai"><div class="qa-bub qa-err">' + esc(m.error) + '</div></div>';
      }
      return '<div class="qa-msg ai"><div class="qa-bub md">' +
        MiniMark.render(m.md || m.content || '', { full: d.full, branch: d.repo && d.repo.default_branch }) +
        '</div></div>';
    }).join('');
  }

  function qaHTML(d) {
    return '<div class="ask-card">' +
      '<div class="ask-head"><span class="ask-tag">问 AI</span>' +
      '<span class="ask-sub">回答基于这个仓库的 README、语言、贡献者与 Releases</span></div>' +
      '<div class="qa-log" id="qaLog">' + qaMessagesHTML(d) + '</div>' +
      '<div class="qa-bar">' +
      '<textarea id="qaInput" rows="1" placeholder="' + esc(I18N.t('直接问，比如「怎么本地跑起来」「License 允许商用吗」')) + '">' + esc(d.qaDraft || '') + '</textarea>' +
      '<button class="primary-btn qa-send" data-act="qa-send">发送</button>' +
      '</div>' +
      '<div class="qa-tip">Enter 发送 · Shift + Enter 换行 · 回答只依据本项目资料</div>' +
      '</div>';
  }

  function aiPageHTML(d) {
    return heroHTML(d) +
      '<div class="ai-page">' +
      '<div id="sumBox">' + sumHTML(d) + '</div>' +
      qaHTML(d) +
      '</div>';
  }

  // 只刷新对话区，输入框和草稿不受影响
  function refreshQA(d) {
    var log = document.getElementById('qaLog');
    if (log && state.detail === d) {
      log.innerHTML = qaMessagesHTML(d);
      var body = $('#drawerBody');
      if (body) body.scrollTop = body.scrollHeight;
      return;
    }
    if (state.detail === d && state.detail.tab !== 'ai') return;
    renderDrawerTab();
  }

  function sendQa(forced) {
    var d = state.detail;
    if (!d || !d.repo) return;
    var inp = document.getElementById('qaInput');
    var q = (typeof forced === 'string' ? forced : (inp ? inp.value : '') || '').trim();
    if (!q) { toast('先写下问题', true); return; }
    if (d.qaBusy) { toast('上一个问题还在回答，稍等', true); return; }
    if (!aiConfig().key) {
      toast('还没配 AI 接口，先去配置', true);
      openSettings('ai');
      return;
    }

    d.qa = d.qa || [];
    d.qa.push({ role: 'user', content: q });
    var pending = { role: 'assistant', pending: true, md: '' };
    d.qa.push(pending);
    d.qaBusy = true;
    d.qaDraft = '';
    refreshQA(d);

    var box = document.getElementById('qaInput');
    if (box) { box.value = ''; box.style.height = 'auto'; box.focus(); }

    var history = [];
    d.qa.forEach(function (m) {
      if (m.pending || m.role === 'system') return;
      var text = m.role === 'user' ? m.content : (m.content || m.md || (m.error ? '（上次回答失败：' + m.error + '）' : ''));
      if (!text) return;
      history.push({ role: m.role, content: String(text).slice(0, 3000) });
    });
    history = history.slice(-QA_MAX_HISTORY);

    var msgs = [{ role: 'system', content: QA_PROMPT + '\n\n【项目资料】\n' + projectContext(d) }].concat(history);

    var paint = throttle(function () {
      if (state.detail !== d) return;
      refreshQA(d);
    }, 140);

    aiChatStream(msgs, { temperature: 0.3, maxTokens: 1400, timeout: 90000 }, function (piece, whole) {
      pending.md = whole;
      paint();
    }).then(function (out) {
      if (state.detail !== d) return;
      var md = stripFence(out).trim();
      d.qaBusy = false;
      var idx = d.qa.indexOf(pending);
      if (idx >= 0) d.qa.splice(idx, 1);
      if (!md) d.qa.push({ role: 'assistant', error: '模型返回为空，换个问法或换个模型再试' });
      else {
        if (aiLastFinish === 'length') md += '\n\n> 回答到模型长度上限被截断，可以追问「接着上面继续说」。';
        d.qa.push({ role: 'assistant', md: md });
      }
      refreshQA(d);
    }).catch(function (e) {
      if (state.detail !== d) return;
      d.qaBusy = false;
      var idx = d.qa.indexOf(pending);
      if (idx >= 0) d.qa.splice(idx, 1);
      d.qa.push({ role: 'assistant', error: (e && e.kind === 'aicancel') ? '已取消' : aiErrorMessage(e) });
      refreshQA(d);
    });
  }

  /* ─────────── Chat Agent（左侧菜单里的自由对话页）─────────── */
  var CHAT_KEY = 'ug:chat';
  var CHAT_HIST_KEY = 'ug:chats';
  var CHAT_HIST_MAX = 60;
  var CHAT_MAX = 40;
  var CHAT_REPO_MAX = 5;
  var CHAT_PROMPT = [
    '你是 USE GITHUB 网站里的 Chat Agent，陪用户聊开源项目、编程选型和上手路径。',
    '规则：',
    '1. 用指定的输出语言，像朋友聊天一样直接，不写"作为一个 AI 助手"这类开场白；',
    '2. 只有当用户这一句明确在要项目推荐（例如"推荐几个""帮我找几个""有什么值得读的""有没有类似 X 的"）时，才在回答结尾另起一行输出：',
    '   [REPOS]owner/repo|owner/repo[/REPOS]',
    '   竖线分隔，最多 4 个，只写你确定真实存在、比较知名的仓库（例如 vuejs/core、facebook/react、golang/go），不要带 https://github.com/、不要带 .git；',
    '   前端会拿这些名字去 GitHub 拉真实数据生成项目卡片，名字写错卡片就出不来；',
    '   用户只是在问概念、怎么选、怎么用、要解释或闲聊时，绝对不要输出 [REPOS]，也不要用 [REPOS] 附带项目；正文里正常提到仓库名就行，卡片只在此刻被明确要推荐时出现；',
    '3. 如果你不确定具体仓库，不要写 [REPOS]，改为最后一行输出 [SEARCH]english keywords[/SEARCH]，里面必须写英文关键词（GitHub 检索不认中文），前端会生成「去搜这个」按钮；',
    '4. 用户问这个网站怎么用时：搜索支持一句话自然语言（AI 搜索）、可按语言/星标/更新时间筛选、有今日新星和趋势榜、详情页可看 README 译文与 AI 项目总结，还能就该项目继续追问；',
    '5. 不知道就直说不知道，不要编版本号、许可证、发布日期或 star 数；',
    '6. 默认控制在 300 字内，需要展开等用户追问。'
  ].join('\n');
  var CHAT_CHIPS = [
    '推荐 3 个值得读源码的前端项目',
    '帮我找 3 个新手友好的 Rust 项目',
    'React 和 Vue 现在怎么选',
    '这个网站怎么用'
  ];
  var CHAT_FOLLOWS = [
    ['这些里哪个最适合新手？', '还有更轻量的替代吗？', '它们主要差别在哪？'],
    ['哪个社区更活跃？', '有中文文档吗？', '怎么最快跑起来？'],
    ['适合放进简历吗？', '有类似的开源项目吗？', '看源码从哪个文件开始？']
  ];

  var chatMsgs = [];
  var chatHist = [];
  var chatId = '';
  var chatBusy = false;
  var chatDraft = '';
  var chatLoaded = false;
  var chatCtrl = null;
  var chatStopped = false;
  var chatPaintTimer = null;
  var chatScrollerEl = null;
  var chatHeadEl = null;
  var chatLastScroll = 0;
  var chatScrollTick = false;

  function chatSystemPrompt() {
    var base = CHAT_PROMPT;
    var cur = state.detail && state.detail.full;
    if (cur) base += '\n（用户此刻正在详情页看 ' + cur + '，可以把它当上下文，但不要重复罗列简介。）';
    else if (state.lastRepo) base += '\n（用户上一次查看的是 ' + state.lastRepo + '，相关时可以结合它回答。）';
    return base;
  }

  function cleanRepoName(s) {
    s = String(s || '').trim()
      .replace(/^https?:\/\/github\.com\//i, '')
      .replace(/^github\.com\//i, '')
      .replace(/\.git$/i, '')
      .replace(/^[`'"<\s]+|[`'"\s>]+$/g, '')
      .replace(/[.,;:]+$/, '');
    return /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(s) ? s : '';
  }

  function dedupeList(arr) {
    var out = [];
    arr.forEach(function (x) { if (x && out.indexOf(x) < 0) out.push(x); });
    return out;
  }

  // 只有用户这一句明确要“推荐项目 / 找项目”时才出卡片，其他对话一律不带
  var CHAT_REPO_ASK = new RegExp([
    '推荐', '推介', '安利', '项目推荐', '好项目',
    '有没有[^。？！\\n]{0,16}(项目|仓库|库|框架|工具)',
    '有什么[^。？！\\n]{0,16}(项目|仓库|库|框架|工具)',
    '哪些[^。？！\\n]{0,12}(项目|仓库|库|框架|工具)',
    '找[^。？！\\n]{0,22}(项目|仓库|库|框架|工具)',
    '值得[^。？！\\n]{0,8}(读|看|学|用|收藏|玩)',
    '适合[^。？！\\n]{0,10}(新手|入门|学习|练手)',
    '入门[^。？！\\n]{0,6}(项目|仓库|库)',
    '练手', '平替', '替代',
    '类似[^。？！\\n]{0,8}(项目|库|工具|框架)',
    '排行榜', '热门[^。？！\\n]{0,4}(项目|仓库|库)',
    '\\brecommend', '\\bsuggest', '\\bfind (me )?(a |some )?(repo|project)'
  ].join('|'), 'i');

  function chatWantsRepos(text) {
    var q = String(text || '').trim();
    if (!q) return false;
    // 纯概念/用法/对比类问题，即使命中关键词也不要卡片
    if (/怎么用|如何使用|是什么意思|是什么|区别|差别|对比|怎么选|选哪个|哪个好|为什么/.test(q) &&
        !/推荐|推介|安利|找[^。？！\n]{0,22}(项目|仓库|库|框架|工具)/.test(q)) return false;
    return CHAT_REPO_ASK.test(q);
  }

  // 解析回答尾部的 [REPOS] / [SEARCH] 指令，正文里不显示这些标记
  function parseChatTags(raw, allowRepos) {
    var text = String(raw || '');
    var repoNames = [], search = '';
    var allow = allowRepos !== false;
    var rm = text.match(/\[REPOS\]([\s\S]*?)\[\/REPOS\]/i);
    if (rm) {
      if (allow) repoNames = dedupeList(rm[1].split(/[|,，、\s]+/).map(cleanRepoName)).slice(0, CHAT_REPO_MAX);
      text = text.replace(rm[0], '');
    }
    var sm = text.match(/\[SEARCH\]([\s\S]*?)\[\/SEARCH\]/i);
    if (sm) {
      search = sm[1].replace(/[[\]`]/g, '').trim().slice(0, 60);
      text = text.replace(sm[0], '');
    }
    if (allow && !repoNames.length) {
      // 兜底：没写标签但正文里出现了 `owner/repo`，也去拉卡片
      var codes = text.match(/`[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+`/g) || [];
      repoNames = dedupeList(codes.map(function (c) { return cleanRepoName(c.replace(/`/g, '')); })).slice(0, CHAT_REPO_MAX);
    }
    return { text: text.replace(/\n{3,}/g, '\n\n').trim(), repoNames: repoNames, search: search };
  }

  // 流式过程中还没收完的标签，先藏起来，避免 "[REPOS" 这种半截标记闪出来
  function visibleChatText(md) {
    var t = String(md || '');
    var cut = -1;
    ['[REPOS]', '[SEARCH]', '[/REPOS]', '[/SEARCH]'].forEach(function (tag) {
      var i = t.indexOf(tag);
      if (i >= 0 && (cut < 0 || i < cut)) cut = i;
    });
    if (cut >= 0) t = t.slice(0, cut);
    return t.trim();
  }

  function fetchChatRepo(name) {
    return api('/repos/' + name, null, 10 * 60000).then(function (r) {
      return {
        full_name: r.full_name || name,
        description: r.description || '',
        stargazers_count: r.stargazers_count || 0,
        language: r.language || '',
        pushed_at: r.pushed_at || '',
        archived: !!r.archived
      };
    });
  }

  function loadChatRepos(m) {
    if (!m || !m.repoNames || !m.repoNames.length) return;
    if (m.reposStatus === 'loading' || m.reposStatus === 'done') return;
    m.reposStatus = 'loading';
    var names = m.repoNames.slice();
    var token = m;
    Promise.all(names.map(function (n) {
      return fetchChatRepo(n).catch(function () { return { full_name: n, failed: true }; });
    })).then(function (list) {
      var okList = [], badList = [];
      list.forEach(function (r) { (r.failed ? badList : okList).push(r); });
      token.repos = okList;
      token.repoFail = badList.map(function (r) { return r.full_name; });
      token.reposStatus = 'done';
      saveChat();
      scheduleChatPaint();
    });
  }

  function chatReposHTML(m) {
    if (!m || !m.repoNames || !m.repoNames.length) return '';
    var html = '<div class="chat-repos">';
    if (m.reposStatus === 'loading' || m.reposStatus === 'queued') {
      html += '<div class="chat-repos-load"><span class="sum-spin"></span>正在拉取 ' + m.repoNames.length + ' 个仓库的真实数据…</div>';
    }
    (m.repos || []).forEach(function (r) {
      var full = r.full_name;
      var live = repoLiveImage(r, 320, 180);
      var shot = live || repoPreviewImage(full);
      var og = live ? ' data-og="' + esc(repoPreviewImage(full)) + '"' : '';
      html += '<article class="chat-repo" data-repo="' + esc(full) + '" tabindex="0" role="button">' +
        '<div class="chat-repo-thumb"><img src="' + esc(shot) + '" alt=""' + og + ' loading="lazy" referrerpolicy="no-referrer"><span>' + esc(full) + '</span></div>' +
        '<div class="chat-repo-body">' +
        '<div class="chat-repo-top"><b>' + esc(full) + '</b><span class="chat-repo-star">★ ' + fmtNum(r.stargazers_count) + '</span></div>' +
        '<p>' + esc(truncate(r.description || '这个仓库还没有填写描述', 92)) + '</p>' +
        '<div class="chat-repo-meta">' +
        (r.language ? '<span class="chat-repo-lang"><i style="background:' + langColor(r.language) + '"></i>' + esc(r.language) + '</span>' : '') +
        (r.pushed_at ? '<span>更新 ' + esc(timeAgo(r.pushed_at)) + '</span>' : '') +
        (r.archived ? '<span class="chat-repo-warn">已归档</span>' : '') +
        '</div></div></article>';
    });
    if (m.reposStatus === 'done' && (m.repoFail || []).length) {
      html += '<div class="chat-repos-miss">没找到：' + m.repoFail.map(function (n) { return esc(n); }).join('、') + '（名字可能写错了）</div>';
    }
    html += '</div>';
    return html;
  }

  function chatSearchHTML(m) {
    if (!m || !m.search) return '';
    return '<div class="chat-ask-search"><button class="chat-search-btn" data-chat-search="' + esc(m.search) + '">' +
      '<svg class="ic"><use href="#i-search"/></svg>用「' + esc(truncate(m.search, 20)) + '」去站内搜</button></div>';
  }

  function uidChat() {
    return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function chatTitleOf(msgs) {
    var first = (msgs || []).filter(function (m) { return m && m.role === 'user' && m.content; })[0];
    var t = first ? String(first.content).replace(/\s+/g, ' ').trim() : '';
    if (!t) return '未命名对话';
    return t.length > 34 ? t.slice(0, 34) + '…' : t;
  }

  function persistChatHist() {
    lsSet(CHAT_HIST_KEY, { t: Date.now(), list: chatHist.slice(0, CHAT_HIST_MAX) });
  }

  // 只加载历史列表；当前对话每次进入页面都是新的
  function loadChat() {
    if (chatLoaded) return;
    chatLoaded = true;
    var data = lsGet(CHAT_HIST_KEY);
    chatHist = data && Array.isArray(data.list) ? data.list.filter(function (s) {
      return s && s.id && Array.isArray(s.msgs) && s.msgs.length;
    }).slice(0, CHAT_HIST_MAX) : [];

    // 把老版本的单条对话迁移成第一段历史
    var old = lsGet(CHAT_KEY);
    if (old && Array.isArray(old.msgs) && old.msgs.length) {
      chatHist.unshift({ id: uidChat(), t: old.t || Date.now(), title: chatTitleOf(old.msgs), msgs: old.msgs.slice(-CHAT_MAX) });
      persistChatHist();
      try { localStorage.removeItem(CHAT_KEY); } catch (e) { }
    }
    renderChatHist();
  }

  // 把当前对话存进历史（同一会话按 id 覆盖，不重复）
  function saveChat() {
    if (!chatMsgs.length) return;
    var alive = chatMsgs.filter(function (m) { return m && !m.pending; });
    if (!alive.length) return;
    if (!chatId) chatId = uidChat();
    var entry = { id: chatId, t: Date.now(), title: chatTitleOf(alive), msgs: alive.slice(-CHAT_MAX) };
    var idx = -1;
    chatHist.some(function (s, i) { if (s.id === chatId) { idx = i; return true; } return false; });
    if (idx >= 0) chatHist[idx] = entry; else chatHist.unshift(entry);
    chatHist = chatHist.slice(0, CHAT_HIST_MAX);
    persistChatHist();
    renderChatHist();
  }

  function startNewChat(keepDraft) {
    if (chatBusy) chatAbort();
    if (chatMsgs.length) saveChat();
    chatMsgs = [];
    chatId = '';
    if (!keepDraft) chatDraft = '';
    var inp = $('#chatInput');
    if (inp) { inp.value = keepDraft ? chatDraft : ''; inp.style.height = 'auto'; }
    syncChatBusy();
    renderChat();
  }

  function renderChatHist() {
    var list = $('#chatHistList');
    if (!list) return;
    var num = $('#chatHistNum');
    if (num) num.textContent = chatHist.length ? chatHist.length + ' 段' : '';
    var badge = $('#chatHistBadge');
    if (badge) {
      badge.hidden = !chatHist.length;
      badge.textContent = chatHist.length > 99 ? '99+' : String(chatHist.length);
    }
    if (!chatHist.length) {
      list.innerHTML = '<div class="chat-hist-empty">还没有历史对话。<br>聊完离开这一页，当前对话会自动存到这里。</div>';
      return;
    }
    list.innerHTML = chatHist.map(function (s) {
      var turns = s.msgs.filter(function (m) { return m.role === 'user'; }).length;
      return '<div class="chat-hist-item' + (s.id === chatId ? ' on' : '') + '" data-chat-hist="' + esc(s.id) + '">' +
        '<div class="chat-hist-main">' +
        '<div class="chat-hist-title">' + esc(s.title) + '</div>' +
        '<div class="chat-hist-meta">' + I18N.t(timeAgo(s.t)) + ' · ' + I18N.t(turns + ' 轮') + ' · ' + I18N.t(s.msgs.length + ' 条消息') + '</div>' +
        '</div>' +
        '<button class="chat-hist-del" data-chat-hist-del="' + esc(s.id) + '">' + I18N.t('删除') + '</button>' +
        '</div>';
    }).join('');
  }

  function openChatHist() {
    loadChat();
    renderChatHist();
    var layer = $('#chatHistLayer');
    if (layer) layer.hidden = false;
  }

  function closeChatHist() {
    var layer = $('#chatHistLayer');
    if (layer) layer.hidden = true;
  }

  function loadChatSession(id) {
    if (!id) return;
    var s = null;
    chatHist.some(function (x) { if (x.id === id) { s = x; return true; } return false; });
    if (!s) return;
    if (chatBusy) chatAbort();
    if (chatMsgs.length && chatId !== id) saveChat();
    chatMsgs = s.msgs.slice(-CHAT_MAX).map(function (m) { return Object.assign({}, m); });
    chatId = s.id;
    chatDraft = '';
    var inp = $('#chatInput');
    if (inp) { inp.value = ''; inp.style.height = 'auto'; }
    closeChatHist();
    syncChatBusy();
    renderChat();
    toast('已切到历史对话');
  }

  function deleteChatHist(id) {
    chatHist = chatHist.filter(function (s) { return s.id !== id; });
    persistChatHist();
    if (id === chatId) {
      chatMsgs = [];
      chatId = '';
      renderChat();
    }
    renderChatHist();
    toast('这段对话已删除');
  }

  var chatClearArm = 0;
  var chatClearTimer = null;

  function resetChatClearArm() {
    chatClearArm = 0;
    if (chatClearTimer) { clearTimeout(chatClearTimer); chatClearTimer = null; }
    var btn = $('#chatHistClearAll');
    if (btn) { btn.textContent = '清空全部历史'; btn.classList.remove('armed'); }
  }

  function clearChatHist() {
    if (!chatHist.length) { toast('历史是空的'); return; }
    var btn = $('#chatHistClearAll');
    var gap = Date.now() - chatClearArm;
    // 第一次点只是“上膛”，3 秒内再点一次才真删；400ms 内的重复触发当作同一次点击
    if (!chatClearArm || gap > 3000 || gap < 400) {
      chatClearArm = Date.now();
      if (btn) { btn.textContent = '再点一次确认清空'; btn.classList.add('armed'); }
      if (chatClearTimer) clearTimeout(chatClearTimer);
      chatClearTimer = setTimeout(resetChatClearArm, 3000);
      toast('再点一次就会清空全部历史', true);
      return;
    }
    resetChatClearArm();
    chatHist = [];
    chatId = '';
    chatMsgs = [];
    persistChatHist();
    renderChatHist();
    renderChat();
    toast('历史对话已全部清空');
  }

  // 把回答里的 owner/repo 变成能直接进详情页的按钮
  function linkifyRepos(root) {
    if (!root) return;
    $$('code', root).forEach(function (c) {
      var t = (c.textContent || '').trim();
      if (t.length < 60 && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(t)) {
        var b = document.createElement('button');
        b.className = 'repo-link';
        b.setAttribute('data-repo', t);
        b.textContent = t;
        if (c.parentNode) c.parentNode.replaceChild(b, c);
      }
    });
    $$('a', root).forEach(function (a) {
      var m = String(a.getAttribute('href') || '').match(/^https?:\/\/github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)\/?$/);
      if (m) {
        a.classList.add('repo-link');
        a.setAttribute('data-repo', m[1]);
        a.removeAttribute('target');
      }
    });
  }

  function chatBubbleHTML(m, idx) {
    if (m.role === 'user') {
      return '<div class="chat-msg me"><div class="chat-bub">' + esc(m.content) + '</div></div>';
    }
    if (m.pending) {
      var live = visibleChatText(m.md);
      if (live) {
        return '<div class="chat-msg ai"><div class="chat-bub md streaming">' + MiniMark.render(live, {}) + '</div></div>';
      }
      return '<div class="chat-msg ai"><div class="chat-bub typing"><span class="sum-spin"></span>正在想…</div></div>';
    }
    if (m.error) {
      return '<div class="chat-msg ai"><div class="chat-bub qa-err">' + esc(m.error) + '</div></div>';
    }
    return '<div class="chat-msg ai">' +
      '<div class="chat-bub md">' + MiniMark.render(m.md || m.content || '', {}) + '</div>' +
      chatSearchHTML(m) +
      chatReposHTML(m) +
      '<div class="chat-tools">' +
      '<button class="chat-tool" data-chat-copy="' + idx + '">复制</button>' +
      '<button class="chat-tool" data-chat-retry="' + idx + '">重新回答</button>' +
      '</div></div>';
  }

  function chatFollowHTML() {
    if (chatBusy || !chatMsgs.length) return '';
    var last = chatMsgs[chatMsgs.length - 1];
    if (!last || last.role !== 'assistant' || last.error || last.pending) return '';
    var turns = chatMsgs.filter(function (m) { return m.role === 'user'; }).length;
    var set = CHAT_FOLLOWS[turns % CHAT_FOLLOWS.length];
    return '<div class="chat-follow"><span>接着问：</span>' + set.map(function (c) {
      return '<button class="chat-chip" data-chat-chip="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('') + '</div>';
  }

  function chatLogHTML() {
    if (!chatMsgs.length) {
      var chips = '';
      CHAT_CHIPS.forEach(function (c) {
        chips += '<button class="chat-chip" data-chat-chip="' + esc(c) + '">' + esc(c) + '</button>';
      });
      return '<div class="chat-empty"><div class="chat-empty-card">' +
        '<b>你好，我是这个站里的 Chat Agent。</b>' +
        '<span>推荐项目时它会直接甩出项目卡片（带星标、语言、预览图），点卡片就进详情页看 README、AI 总结和中文翻译。也可以问选型、问概念、问怎么上手。</span>' +
        '<ul class="chat-empty-list">' +
        '<li>「推荐 3 个值得读源码的 React 生态项目」→ 卡片直接出来</li>' +
        '<li>「Rust 的 async 运行时怎么选」→ 讲清差别</li>' +
        '<li>「帮我起个搜索词：想找轻量博客框架」→ 一键去站内搜</li>' +
        '</ul>' +
        '<div class="chat-chips">' + chips + '</div></div></div>';
    }
    var html = chatMsgs.map(chatBubbleHTML).join('');
    return html + chatFollowHTML();
  }

  function renderChat() {
    var log = document.getElementById('chatLog');
    if (!log) return;
    var needLoad = [];
    chatMsgs.forEach(function (m) {
      if (m && m.repoNames && m.repoNames.length && !m.reposStatus) {
        m.reposStatus = 'queued';
        needLoad.push(m);
      }
    });
    log.innerHTML = chatLogHTML();
    linkifyRepos(log);
    var page = document.getElementById('chatPage');
    var area = $('#scrollArea');
    if (area && page && !page.hidden) {
      // 只有初始欢迎语时停在顶部，避免手机端一进来就把标题栏滚走
      area.scrollTop = chatMsgs.length > 1 ? area.scrollHeight : 0;
    }
    needLoad.forEach(loadChatRepos);
  }

  // 流式/批量加载时合并重绘，避免一帧刷十几次
  function scheduleChatPaint() {
    if (chatPaintTimer) return;
    chatPaintTimer = setTimeout(function () {
      chatPaintTimer = null;
      renderChat();
    }, 120);
  }

  function syncChatBusy() {
    var b = $('#chatSend');
    if (!b) return;
    b.textContent = chatBusy ? '停止' : '发送';
    b.classList.toggle('is-stop', chatBusy);
  }

  function chatAbort() {
    chatStopped = true;
    if (chatCtrl) chatCtrl.abort();
  }

  function sendChat(forced) {
    loadChat();
    var inp = document.getElementById('chatInput');
    var q = (typeof forced === 'string' ? forced : (inp ? inp.value : '') || '').trim();
    if (!q) { toast('先说点什么', true); return; }
    if (chatBusy) { toast('上一个问题还在回答，稍等', true); return; }
    if (!aiConfig().key) {
      toast('先配好 AI 接口，Chat Agent 才能开口', true);
      openSettings('ai');
      return;
    }

    chatMsgs.push({ role: 'user', content: q });
    var pending = { role: 'assistant', pending: true, md: '' };
    chatMsgs.push(pending);
    chatBusy = true;
    chatStopped = false;
    chatDraft = '';
    if (inp) { inp.value = ''; inp.style.height = 'auto'; }
    syncChatBusy();
    renderChat();

    var hist = chatMsgs.filter(function (m) { return !m.pending; }).slice(-16).map(function (m) {
      return { role: m.role, content: String(m.content || m.md || '').slice(0, 2000) };
    });

    chatCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;

    aiChatStream([{ role: 'system', content: chatSystemPrompt() }].concat(hist),
      { temperature: 0.6, maxTokens: 1200, timeout: 90000, signal: chatCtrl ? chatCtrl.signal : undefined },
      function (piece, whole) {
        pending.md = whole;
        scheduleChatPaint();
      }
    ).then(function (out) {
      chatBusy = false;
      chatCtrl = null;
      var wasStopped = chatStopped;
      chatStopped = false;
      var i = chatMsgs.indexOf(pending);
      if (i >= 0) chatMsgs.splice(i, 1);
      if (wasStopped) {
        // 用户点了停止：保留已收到的部分，标记一下，不再去拉推荐卡片
        var cut = visibleChatText(out);
        if (cut) chatMsgs.push({ role: 'assistant', md: cut + '\n\n（已停止生成）' });
        saveChat();
        syncChatBusy();
        renderChat();
        return;
      }
      var parsed = parseChatTags(stripFence(out), chatWantsRepos(q));
      if (!parsed.text && !parsed.repoNames.length) {
        chatMsgs.push({ role: 'assistant', error: '这一轮没生成内容，换个说法再试' });
      } else {
        chatMsgs.push({
          role: 'assistant',
          md: parsed.text || (parsed.repoNames.length ? '我挑了几个仓库，直接点卡片看详情：' : '这一轮没生成内容，换个说法再试'),
          repoNames: parsed.repoNames,
          search: parsed.search
        });
      }
      saveChat();
      syncChatBusy();
      renderChat();
      var fi = document.getElementById('chatInput');
      if (fi) fi.focus();
    }).catch(function (e) {
      chatBusy = false;
      chatCtrl = null;
      var kind = e && e.kind;
      var wasStopped2 = chatStopped;
      chatStopped = false;
      var partial = visibleChatText(pending.md);
      var i = chatMsgs.indexOf(pending);
      if (i >= 0) chatMsgs.splice(i, 1);
      if (kind === 'aicancel' || wasStopped2) {
        if (partial) chatMsgs.push({ role: 'assistant', md: partial + '\n\n（已停止生成）' });
      } else {
        chatMsgs.push({ role: 'assistant', error: aiErrorMessage(e) });
      }
      saveChat();
      syncChatBusy();
      renderChat();
    });
  }

  function retryChat(idx) {
    if (chatBusy) { toast('等这一轮说完再重试', true); return; }
    var userIdx = idx - 1;
    while (userIdx >= 0 && chatMsgs[userIdx].role !== 'user') userIdx--;
    if (userIdx < 0) return;
    var q = chatMsgs[userIdx].content;
    chatMsgs = chatMsgs.slice(0, userIdx);
    saveChat();
    renderChat();
    sendChat(q);
  }

  function clearChat() {
    if (chatBusy) chatAbort();
    if (!chatMsgs.length && !chatBusy) { toast('还没有对话'); return; }
    if (chatId) chatHist = chatHist.filter(function (s) { return s.id !== chatId; });
    chatMsgs = [];
    chatId = '';
    chatBusy = false;
    chatCtrl = null;
    chatDraft = '';
    var inp = $('#chatInput');
    if (inp) { inp.value = ''; inp.style.height = 'auto'; }
    persistChatHist();
    renderChatHist();
    syncChatBusy();
    renderChat();
    toast('当前对话已清空');
  }

  function searchFromChat(kw) {
    kw = String(kw || '').trim();
    if (!kw) return;
    state.q = kw;
    $('#searchInput').value = kw;
    $('#searchClear').hidden = false;
    hideChatPage();
    noteSearch(kw);
    hideSearchHistory();

    // GitHub 检索不认中文：中文建议交给 AI 搜索转成英文条件，没配 Key 就提示用户改英文
    if (/[\u4e00-\u9fa5]/.test(kw)) {
      if (aiConfig().key) {
        state.mode = 'search';
        $('#hero').hidden = true;
        syncNav();
        aiSearch();
      } else {
        state.mode = 'search';
        $('#hero').hidden = false;
        syncNav();
        toast('GitHub 只认英文关键词，已在搜索框填好，改成英文再回车', true);
        $('#searchInput').focus();
      }
      return;
    }
    setMode('search');
  }

  function exportChat() {
    if (!chatMsgs.length) { toast('还没有对话可导出', true); return; }
    var lines = ['# USE GITHUB · Chat Agent 对话', '', '导出时间：' + new Date().toLocaleString('zh-CN'), ''];
    chatMsgs.forEach(function (m) {
      if (m.pending) return;
      lines.push('## ' + (m.role === 'user' ? '我' : 'Chat Agent'), '');
      lines.push(String(m.content || m.md || m.error || ''), '');
      if (m.repoNames && m.repoNames.length) lines.push('推荐仓库：' + m.repoNames.join('、'), '');
      if (m.search) lines.push('搜索建议：' + m.search, '');
    });
    var blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'chat-agent-' + new Date().toISOString().slice(0, 10) + '.md';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    toast('对话已导出为 Markdown');
  }

  function showChatPage() {
    var enterFresh = state.mode !== 'chat';
    state.mode = 'chat';
    if (chatHeadEl) chatHeadEl.classList.remove('tucked');
    if (chatScrollerEl) {
      chatScrollerEl.classList.add('chat-mode');
      chatLastScroll = chatScrollerEl.scrollTop;
    }
    state.page = 1;
    state.items = [];
    state.exhausted = false;
    state.ai.plan = null;
    state.ai.ranking = null;
    renderAIBanner(null);

    $('#hero').hidden = true;
    $('#filters').hidden = true;
    $('#resultHead').hidden = true;
    $('#results').innerHTML = '';
    $('#stateBox').hidden = true;
    $('#loadMoreWrap').hidden = true;
    $('#chatPage').hidden = false;
    $('#searchInput').value = state.q;
    $('#searchClear').hidden = !state.q;

    syncNav();
    renderEntrySeg();
    loadChat();
    if (enterFresh) startNewChat(false);
    renderChat();

    var ctx = $('#chatCtx');
    if (ctx) {
      var current = (state.detail && state.detail.full) || state.lastRepo || '';
      if (current) {
        ctx.hidden = false;
        ctx.innerHTML = (state.detail && state.detail.full ? '当前上下文：' : '上次看的是 ') +
          '<code>' + esc(current) + '</code> · 可以接着问它';
      } else {
        ctx.hidden = true;
        ctx.innerHTML = '';
      }
    }

    var ci = $('#chatInput');
    if (ci) {
      if (!ci.value && chatDraft) ci.value = chatDraft;
      ci.style.height = 'auto';
      ci.style.height = Math.min(ci.scrollHeight || 44, 140) + 'px';
      ci.focus();
    }
  }

  function hideChatPage() {
    if (chatMsgs.length) saveChat();
    closeChatHist();
    if (chatScrollerEl) chatScrollerEl.classList.remove('chat-mode');
    if (chatHeadEl) chatHeadEl.classList.remove('tucked');
    var page = $('#chatPage');
    if (page) page.hidden = true;
    var filters = $('#filters');
    if (filters) filters.hidden = false;
  }

  var TR_LIMIT = 20000;         // 整份最多翻这么多字符（20k 已覆盖绝大多数 README）
  var TR_CHUNK = 1800;          // 但真正发给模型的是 1800 字符一段，成功率比一次性灌进去高得多
  var TR_PREFIX = 'ug:tr:';

  // 粗略识别 README 的自然语言，避免把已经是目标语言的正文再翻一遍
  function langSample(text) {
    return String(text || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/`[^`]*`/g, ' ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/https?:\/\/\S+/g, ' ')
      .replace(/^\s*#{1,6}\s*/gm, ' ')
      .replace(/^\s*>\s*/gm, ' ')
      .replace(/[*_~|]/g, ' ')
      .slice(0, 5000);
  }

  function detectReadmeLang(text) {
    var s = langSample(text);
    if (!s) return '';
    var han = (s.match(/[\u3400-\u4dbf\u4e00-\u9fff]/g) || []).length;
    var kana = (s.match(/[\u3040-\u30ff]/g) || []).length;
    var hangul = (s.match(/[\uac00-\ud7af]/g) || []).length;
    var cyr = (s.match(/[\u0400-\u04ff]/g) || []).length;
    var latin = (s.match(/[A-Za-z\u00c0-\u024f]/g) || []).length;
    var total = han + kana + hangul + cyr + latin;
    if (!total) return '';
    if (hangul / total > 0.12) return 'ko';
    if (kana / total > 0.06 && kana + han > total * 0.3) return 'ja';
    if (cyr / total > 0.28) return 'ru';
    if (han / total > 0.3 && kana / total < 0.04) {
      var trad = '們這個說為與學國發經進實應時會開關無麼樣讓還車東門長風飛點電話魚鳥龍體臺灣數據網頁軟錯誤選擇轉換讀寫聽見覺紅綠藍黃';
      var simp = '们这个说为与学国发经进实应时会开关无么样让还车东门长凤飞点电话鱼鸟龙体台数据网页软错误选择转换读写听见觉红绿蓝黄';
      var tc = 0, sc = 0;
      for (var i = 0; i < s.length; i++) {
        if (trad.indexOf(s[i]) >= 0) tc++;
        if (simp.indexOf(s[i]) >= 0) sc++;
      }
      if (tc > sc * 1.5) return 'zh-TW';
      if (sc > tc * 1.5) return 'zh-CN';
      return 'zh';
    }
    if (latin / total < 0.35) return '';
    var words = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/ß/g, 'ss').match(/[a-z]{2,}/g) || [];
    if (words.length < 12) return '';
    var stop = {
      en: 'the and of to in for is are with this that on as by from or be it you can use not we at an if will was has have'.split(' '),
      fr: 'le la les des un une du de et est sont pour dans avec sur pas que qui au aux ce cette plus par comme mais ou'.split(' '),
      de: 'der die das und ist sind fur mit von den dem ein eine auf nicht oder auch als bei aus wird werden wie'.split(' '),
      es: 'el la los las de del que es son para con por en un una no se como pero sin sobre este esta'.split(' '),
      pt: 'os as de do da que e sao para com por em um uma nao se como mas sobre este esta'.split(' ')
    };
    var scores = {};
    Object.keys(stop).forEach(function (code) {
      var set = {};
      stop[code].forEach(function (w) { if (w.length > 1) set[w] = 1; });
      scores[code] = words.filter(function (w) { return set[w]; }).length;
    });
    var pairs = Object.keys(scores).sort(function (a, b) { return scores[b] - scores[a]; });
    var best = pairs[0], second = pairs[1] || '';
    var need = Math.max(3, Math.round(words.length * 0.035));
    if (scores[best] >= need && (!second || scores[best] >= scores[second] * 1.25)) return best;
    return '';
  }

  function sameAsUiLang(detected, target) {
    if (!detected) return false;
    if (detected === 'zh') return target === 'zh-CN' || target === 'zh-TW';
    return detected === target;
  }
  var TR_PROMPT = [
    '你是开源项目 README 的翻译。把下面这份 Markdown 完整翻译成指定的目标语言。',
    '要求：',
    '1. 保留全部 Markdown 结构与标记（标题层级、列表符号、表格、引用、分隔线），不要合并或删减段落；',
    '2. 代码块内容、行内代码、命令、变量名、URL、图片地址、徽章链接保持原样，不要翻译；',
    '3. 专有名词（项目名、框架名、API 名、产品名）保留英文；',
    '4. 不要添加原文没有的解释、评论、广告或总结，不要输出任何前后缀说明；',
    '5. 只输出译文本身，不要用 ``` 把整篇包起来。'
  ].join('\n');

  function stripFence(text) {
    var s = String(text || '').trim();
    var m = s.match(/^```[a-zA-Z]*\s*\n([\s\S]*?)\n?```$/);
    return m ? m[1].trim() : s;
  }

  function sliceMarkdown(text, limit) {
    var s = String(text || '');
    if (s.length <= limit) return { text: s, limited: false };
    var cut = s.slice(0, limit);
    var nl = cut.lastIndexOf('\n\n');
    if (nl > limit * 0.6) cut = cut.slice(0, nl);
    var fences = (cut.match(/```/g) || []).length;
    if (fences % 2 === 1) {
      var last = cut.lastIndexOf('```');
      if (last > 0) cut = cut.slice(0, last);
    }
    return { text: cut, limited: true };
  }

  // 按行切块，尽量落在段落边界，代码块绝不从中间断开
  function splitChunks(text, size) {
    var lines = String(text || '').split('\n');
    var parts = [], buf = [], len = 0, inFence = false;
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i];
      if (/^\s{0,3}```/.test(ln)) inFence = !inFence;
      buf.push(ln);
      len += ln.length + 1;
      if (len >= size && !inFence) {
        parts.push(buf.join('\n'));
        buf = [];
        len = 0;
      }
    }
    if (buf.length) parts.push(buf.join('\n'));
    return parts.filter(function (p) { return p.trim(); });
  }

  function trCacheKey(full, text) {
    return TR_PREFIX + full + ':' + hashStr(text.slice(0, 300) + '|' + text.length) + ':' + aiOutputLang();
  }
  function trCacheGet(full, text) {
    var key = trCacheKey(full, text);
    var o = lsGet(key);
    if (!o || !o.md) return null;
    if (Date.now() - (o.t || 0) > 7 * DAY) {
      try { localStorage.removeItem(key); } catch (e) {}
      return null;
    }
    return o;
  }
  function trCacheSet(full, text, md, limited, limit, partial) {
    lsSet(trCacheKey(full, text), { t: Date.now(), md: md, limited: !!limited, limit: limit || 0, partial: partial || 0 });
    lsTrim(TR_PREFIX, 30);
  }

  function trBarHTML(d) {
    var r = d && d.readme;
    if (!r || r.error || !r.text) return '';
    var tr = r.tr;
    var sameNow = (tr && tr.status === 'same') ||
      (!tr && sameAsUiLang(detectReadmeLang(r.text), aiOutputLang()));

    if (sameNow) {
      return '<div class="tr-bar done"><span class="tr-tag">AI 翻译</span>' +
        '<span class="tr-sub">这份 README 已经是当前界面语言，无需翻译。</span></div>';
    }

    if (!aiConfig().key) {
      return '<div class="tr-bar"><span class="tr-tag">AI 翻译</span>' +
        '<span class="tr-sub">配好 AI 接口后，打开项目会自动把 README 翻成当前界面语言</span>' +
        '<span class="spacer"></span><button class="ghost-btn tr-btn" data-act="tr-settings">去配置</button></div>';
    }
    if (!tr) {
      return '<div class="tr-bar"><span class="tr-tag">AI 翻译</span>' +
        '<span class="tr-sub">让 AI 把这份 README 翻成当前界面语言，代码和链接保持原样</span>' +
        '<span class="spacer"></span><button class="ghost-btn tr-btn" data-act="tr-run">翻译</button></div>';
    }
    if (tr.status === 'loading') {
      var viewing = d.readmeLang === 'translated';
      return '<div class="tr-bar loading"><span class="tr-spin"></span>' +
        '<span class="tr-sub">AI 正在翻译 README…' + (tr.progress ? ' ' + esc(tr.progress) : '') + '</span>' +
        '<span class="spacer"></span>' +
        (tr.chunks ? '<button class="ghost-btn tr-btn" data-act="tr-toggle">' + (viewing ? '看原文' : '看译文') + '</button>' : '') +
        '<button class="ghost-btn tr-btn" data-act="tr-cancel">取消</button>' +
        '<small class="tr-note">逐段翻译，翻好一段就显示一段</small></div>';
    }
    if (tr.status === 'error') {
      return '<div class="tr-bar err"><span class="tr-tag">AI 翻译</span>' +
        '<span class="tr-sub">' + esc(tr.msg) + '</span>' +
        '<span class="spacer"></span><button class="ghost-btn tr-btn" data-act="tr-run">重试</button></div>';
    }

    var viewing = d.readmeLang === 'translated';
    return '<div class="tr-bar done"><span class="tr-tag">AI 译文</span>' +
      '<span class="tr-sub">' + (tr.cancelled ? '已取消，还有 ' + tr.partial + ' 段没翻' : ((viewing ? '正在看译文' : '译文已就绪') +
        (tr.segments > 1 ? ' · ' + tr.segments + ' 段' : '') +
        (tr.partial ? ' · ' + tr.partial + ' 段保留英文原文' : ''))) +
      (tr.limited ? ' · 只翻了原文前 ' + (tr.limit || TR_LIMIT) + ' 字符' : '') +
      (tr.cached ? ' · 本地缓存' : '') + '</span>' +
      '<span class="spacer"></span>' +
      (tr.partial && tr.chunks ? '<button class="ghost-btn tr-btn" data-act="tr-fix">' + (tr.cancelled ? '继续翻译' : '补翻失败段') + '</button>' : '') +
      '<button class="ghost-btn tr-btn" data-act="tr-toggle">' + (viewing ? '看原文' : '看译文') + '</button>' +
      '<button class="ghost-btn tr-btn" data-act="tr-redo" title="忽略缓存，整篇重译">重新翻译</button></div>';
  }

  function updateTrBar() {
    var bar = $('#trBar');
    if (!bar || !state.detail) return;
    bar.innerHTML = trBarHTML(state.detail);
  }

  // 翻完是否立刻切到译文：手动翻译总是切；自动翻译只在读者还停在顶部时切，避免把人从原文中部拽走
  function showTranslatedNow(d, manual) {
    if (!d || !d.readme) return false;
    if (!manual) {
      var body = document.getElementById('drawerBody');
      if (body && body.scrollTop > 160) return false;
    }
    d.readmeLang = 'translated';
    return true;
  }

  function refreshReadmeUI(full, manual) {
    var d = state.detail;
    if (!d || d.full !== full || d.tab !== 'readme') return;
    if (manual) renderDrawerTab();
    else updateTrBar();
  }

  // 边翻边显示：已翻好的段立刻换成中文，还没轮到的段先留英文原文，翻到哪显示到哪
  function paintStreaming(d, full, chunks, stage, branch) {
    var body = $('#drawerBody');
    if (!body || state.detail !== d || d.tab !== 'readme' || d.readmeLang !== 'translated') return;
    var el = body.querySelector('.md');
    if (!el) return;

    var st = body.scrollTop;
    var anchorTxt = '';
    var anchorOff = 0;
    if (st > 40) {
      var kids = el.children;
      for (var i = 0; i < kids.length; i++) {
        if (kids[i].offsetTop >= st - 4) {
          anchorTxt = (kids[i].textContent || '').slice(0, 40);
          anchorOff = kids[i].offsetTop;
          break;
        }
      }
    }

    var md = chunks.map(function (c, i) {
      return stage[i] && stage[i].ok ? stage[i].md : c;
    }).join('\n\n');

    el.innerHTML = MiniMark.render(md, { full: full, branch: branch });
    updateTrBar();

    // 中文比英文短，直接沿用 scrollTop 会读到别的地方；按原锚点元素把位置对回去
    if (st > 40 && anchorTxt) {
      var nk = el.children;
      for (var j = 0; j < nk.length; j++) {
        if ((nk[j].textContent || '').slice(0, 40) === anchorTxt) {
          body.scrollTop = Math.max(0, nk[j].offsetTop - (anchorOff - st));
          break;
        }
      }
    }
  }

  async function translateReadme(full, manual, force) {
    var d = state.detail;
    if (!d || d.full !== full) return;
    var r = d.readme;
    if (!r || !r.text || r.error) return;
    if (r.tr && r.tr.status === 'loading') return;

    var targetLang = aiOutputLang();
    var sourceLang = detectReadmeLang(r.text);
    if (sameAsUiLang(sourceLang, targetLang)) {
      r.tr = { status: 'same', sourceLang: sourceLang, lang: targetLang };
      d.readmeLang = 'original';
      refreshReadmeUI(full, manual);
      if (manual) toast('这份 README 已经是当前界面语言，无需翻译。');
      return;
    }

    if (!aiConfig().key) {
      if (manual) {
        toast('先配置 AI 接口，才能翻译 README', true);
        openSettings('ai');
      }
      return;
    }

    var branch = d.repo ? (d.repo.default_branch || '') : '';

    if (!force) {
      var hit = trCacheGet(full, r.text);
      if (hit) {
        r.tr = {
          status: 'done', md: hit.md,
          html: MiniMark.render(hit.md, { full: full, branch: branch }),
          limited: !!hit.limited, limit: hit.limit || TR_LIMIT,
          partial: hit.partial || 0, cached: true, lang: aiOutputLang()
        };
        if (showTranslatedNow(d, manual)) renderDrawerTab();
        else updateTrBar();
        return;
      }
    }

    var clipped = sliceMarkdown(r.text, TR_LIMIT);
    var chunks = splitChunks(clipped.text, TR_CHUNK);
    if (!chunks.length) return;

    var fixOnly = force === 'fix';
    var prevChunks = (fixOnly && r.tr && r.tr.chunks) ? r.tr.chunks : null;

    var loadingToken = {
      status: 'loading', progress: '', lang: aiOutputLang(),
      ctrl: (typeof AbortController !== 'undefined') ? new AbortController() : null
    };
    r.tr = loadingToken;

    // 读者还停在顶部时，自动翻译就直接切到译文视图，让已翻好的段一段段顶上来
    var bodyEl = $('#drawerBody');
    var atTop = !bodyEl || bodyEl.scrollTop <= 160;
    if (manual || d.readmeLang === 'translated' || atTop) d.readmeLang = 'translated';
    updateTrBar();

    var stage = [];
    var failed = 0;
    var lastErr = null;
    var prevOkCount = 0;
    var cancelled = false;

    for (var si = 0; si < chunks.length; si++) {
      var pv = prevChunks && prevChunks[si];
      if (pv && pv.ok) { stage.push({ ok: true, md: pv.md }); prevOkCount += 1; }
      else stage.push({ ok: false, md: chunks[si] });
    }
    loadingToken.chunks = stage;
    if (prevOkCount) paintStreaming(d, full, chunks, stage, branch);

    try {
      for (var ci = 0; ci < chunks.length; ci++) {
        if (cancelled) break;
        var chunk = chunks[ci];
        var prev = prevChunks && prevChunks[ci];
        if (prev && prev.ok) continue;

        var done = false;
        var tries = [
          { text: chunk, tokens: 2048 },
          { text: sliceMarkdown(chunk, 1100).text, tokens: 1400 },
          { text: sliceMarkdown(chunk, 700).text, tokens: 900 }
        ];

        for (var ti = 0; ti < tries.length; ti++) {
          if (state.detail !== d || !d.readme || d.readme.tr !== loadingToken) return;
          loadingToken.progress = chunks.length > 1 ? '第 ' + (ci + 1) + '/' + chunks.length + ' 段' : '';
          updateTrBar();
          try {
            var out = await aiChat([
              { role: 'system', content: TR_PROMPT },
              { role: 'user', content: '请把下面这段 README 翻译成指定的目标语言：\n\n' + tries[ti].text }
            ], { temperature: 0.25, maxTokens: tries[ti].tokens, timeout: 60000, signal: loadingToken.ctrl ? loadingToken.ctrl.signal : null });

            if (state.detail !== d || !d.readme || d.readme.tr !== loadingToken) return;
            var md = stripFence(out).trim();
            if (!md) {
              var be = new Error('这段返回了空内容');
              be.kind = 'aiempty';
              throw be;
            }
            if (aiLastFinish === 'length' && ti < tries.length - 1) {
              var te = new Error('这段译文被截断');
              te.kind = 'ailength';
              throw te;
            }
            // 模型有时不报截断，只是自己收尾；译文长度明显短于原文说明只翻了一部分，降一档重来
            if (ti === 0 && md.length < Math.max(60, Math.round(tries[ti].text.length * 0.12))) {
              var se = new Error('这段只翻了一部分');
              se.kind = 'aishort';
              throw se;
            }
            stage[ci] = { ok: true, md: md };
            done = true;
            paintStreaming(d, full, chunks, stage, branch);
            break;
          } catch (inner) {
            lastErr = inner;
            if (inner.kind === 'aicancel') { cancelled = true; ti = tries.length; break; }
            var retryable = inner.kind === 'aiempty' || inner.kind === 'ailength' ||
              inner.kind === 'aishort' || inner.kind === 'aifilter' || inner.kind === 'aireason' ||
              inner.status === 400 || inner.status === 413 || inner.status === 429;
            if (!retryable) ti = tries.length;
          }
        }

        if (!done) {
          if (cancelled) break;
          failed += 1;
          stage[ci] = { ok: false, md: chunk };
        }
      }

      if (cancelled) {
        if (state.detail !== d || !d.readme) return;
        var snow = stage.filter(function (c) { return c.ok; }).length;
        if (!snow) {
          d.readme.tr = null;
          if (d.readmeLang === 'translated') d.readmeLang = 'original';
          renderDrawerTab();
          toast('已取消翻译', true);
          return;
        }
        var leftN = chunks.length - snow;
        var wholeX = stage.map(function (c) { return c.md; }).join('\n\n');
        d.readme.tr = {
          status: 'done', md: wholeX,
          html: MiniMark.render(wholeX, { full: full, branch: branch }),
          limited: clipped.limited, limit: clipped.limited ? TR_LIMIT : 0,
          partial: leftN, segments: chunks.length, chunks: stage, cancelled: true, lang: loadingToken.lang
        };
        if (d.readmeLang === 'translated') renderDrawerTab();
        else updateTrBar();
        toast('已取消翻译，已翻好的段保留');
        return;
      }

      if (state.detail !== d || !d.readme || d.readme.tr !== loadingToken) return;
      if (failed >= chunks.length) {
        d.readme.tr = { status: 'error', msg: aiErrorMessage(lastErr) };
        refreshReadmeUI(full, manual);
        if (manual) toast(aiErrorMessage(lastErr), true);
        return;
      }

      var whole = stage.map(function (c) { return c.md; }).join('\n\n');
      d.readme.tr = {
        status: 'done', md: whole,
        html: MiniMark.render(whole, { full: full, branch: branch }),
        limited: clipped.limited, limit: clipped.limited ? TR_LIMIT : 0,
        partial: failed, segments: chunks.length, chunks: stage, lang: loadingToken.lang
      };
      trCacheSet(full, r.text, whole, clipped.limited, clipped.limited ? TR_LIMIT : 0, failed);
      if (d.readmeLang === 'translated' || showTranslatedNow(d, manual)) renderDrawerTab();
      else updateTrBar();
    } catch (e) {
      if (state.detail !== d || !d.readme || d.readme.tr !== loadingToken) return;
      d.readme.tr = { status: 'error', msg: aiErrorMessage(e) };
      refreshReadmeUI(full, manual);
      if (manual) toast(aiErrorMessage(e), true);
    }
  }

  /* ─────────── 抽屉 ─────────── */
  function openRepo(full, meta) {
    if (!full) return;
    state.lastRepo = full;
    state.detail = {
      full: full,
      meta: meta || null,
      repo: null,
      readme: null,
      readmeDone: false,
      contributors: null,
      releases: null,
      languages: null,
      tab: 'readme',
      readmeLang: 'original',
      sum: null,
      qa: [],
      qaDraft: '',
      qaBusy: false,
      qaFocus: false,
      loading: true
    };

    $('#drawerTitle').textContent = full;
    $('#drawerKicker').textContent = '仓库详情';
    $('#drawerCopy').setAttribute('data-copy', 'https://github.com/' + full);
    $('#drawerBody').innerHTML = drawerSkeletonHTML();
    $$('.dtab').forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-tab') === 'readme'); });
    $('#drawerStar').classList.toggle('fav-on', isFav(full));

    $('#drawer').classList.add('open');
    $('#drawer').setAttribute('aria-hidden', 'false');
    $('#overlay').hidden = false;

    if (meta && meta.html_url) {
      $('#drawerOpen').setAttribute('data-url', meta.html_url);
      addRecent(meta);
    } else {
      $('#drawerOpen').removeAttribute('data-url');
    }

    loadDetail(full, meta);
  }

  function closeDrawer() {
    $('#drawer').classList.remove('open');
    $('#drawer').setAttribute('aria-hidden', 'true');
    $('#overlay').hidden = true;
    state.detail = null;
  }

  async function loadDetail(full, meta) {
    try {
      var repo = await api('/repos/' + full, null, 600000);
      if (!state.detail || state.detail.full !== full) return;
      state.detail.repo = repo;
      state.detail.loading = false;

      $('#drawerOpen').setAttribute('data-url', repo.html_url);
      $('#drawerCopy').setAttribute('data-copy', repo.html_url);
      $('#drawerTitle').textContent = repo.full_name;
      $('#drawerKicker').textContent = (repo.owner && repo.owner.type === 'Organization') ? '组织仓库' : '仓库详情';
      $('#drawerStar').classList.toggle('fav-on', isFav(full));

      // 补全卡片里的元数据
      addRecent(repo);

      renderDrawerTab();

      // README 与语言分布并行拉取
      loadReadme(full, repo.default_branch || 'HEAD');
      loadLanguages(full);
    } catch (e) {
      if (!state.detail || state.detail.full !== full) return;
      state.detail.loading = false;
      $('#drawerBody').innerHTML = '<div class="drawer-empty"><svg class="ic"><use href="#i-issue"/></svg><br>' +
        (e.kind === 'rate' ? '请求额度用尽，暂时无法读取详情。' : '读取仓库信息失败：' + esc(e.message)) +
        '</div>';
    }
  }

  function drawerSkeletonHTML() {
    var l = '';
    for (var i = 0; i < 6; i++) {
      l += '<div class="sk-line" style="width:' + (96 - i * 9) + '%"></div>';
    }
    return '<div class="drawer-skeleton">' +
      '<div class="sk-line" style="width:46%;height:18px"></div>' +
      '<div class="sk-line" style="width:88%"></div>' +
      l + '</div>';
  }

  async function loadReadme(full, branch) {
    var payload = null;
    try {
      var r = await api('/repos/' + full + '/readme', null, 900000);
      if (!r || !r.content) throw new Error('empty');
      var text = b64ToUtf8(r.content);
      payload = {
        html: MiniMark.render(text, { full: full, branch: branch }),
        name: r.name || 'README.md',
        size: text.length,
        text: text,
        tr: null
      };
    } catch (e) {
      payload = {
        error: e.status === 404
          ? '这个仓库没有 README 文件，或它是一个空仓库。'
          : (e.kind === 'rate' ? '请求额度用尽，暂时读不到 README。' : 'README 加载失败。')
      };
    }
    if (!state.detail || state.detail.full !== full) return;
    state.detail.readme = payload;
    state.detail.readmeDone = true;
    if (state.detail.tab === 'readme') renderDrawerTab();
    else if (state.detail.tab === 'ai' && payload.text) {
      // README 全文刚到，之前只按元信息生成的总结要作废重来
      state.detail.sum = null;
      renderDrawerTab();
    }

    // 自动翻译：开关打开且已配好 AI，就在后台翻，不打断阅读
    if (payload.text && load('trAuto', true) !== false && aiConfig().key) {
      translateReadme(full);
    }
  }

  async function loadLanguages(full) {
    try {
      var langs = await api('/repos/' + full + '/languages', null, 1800000);
      if (!state.detail || state.detail.full !== full) return;
      state.detail.languages = langs;
      if (state.detail.tab === 'about') renderDrawerTab();
    } catch (e) { /* 忽略 */ }
  }

  async function loadContributors(full) {
    if (!state.detail) return;
    if (state.detail.contributors) { renderDrawerTab(); return; }
    $('#drawerBody').innerHTML = drawerSkeletonHTML();
    try {
      var list = await api('/repos/' + full + '/contributors', { per_page: 20, anon: 1 }, 1800000);
      state.detail.contributors = Array.isArray(list) ? list : [];
    } catch (e) {
      state.detail.contributors = [];
    }
    if (state.detail && state.detail.tab === 'people') renderDrawerTab();
  }

  async function loadReleases(full) {
    if (!state.detail) return;
    if (state.detail.releases) { renderDrawerTab(); return; }
    $('#drawerBody').innerHTML = drawerSkeletonHTML();
    try {
      var list = await api('/repos/' + full + '/releases', { per_page: 8 }, 900000);
      state.detail.releases = Array.isArray(list) ? list : [];
    } catch (e) {
      state.detail.releases = [];
    }
    if (state.detail && state.detail.tab === 'releases') renderDrawerTab();
  }

  function b64ToUtf8(b64) {
    var clean = String(b64).replace(/\s/g, '');
    var bin = atob(clean);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    try { return new TextDecoder('utf-8').decode(bytes); }
    catch (e) { return bin; }
  }

  function renderDrawerTab() {
    var d = state.detail;
    if (!d) return;
    var body = $('#drawerBody');
    var repo = d.repo;

    $$('.dtab').forEach(function (t) {
      t.classList.toggle('on', t.getAttribute('data-tab') === d.tab);
    });

    if (!repo) {
      body.innerHTML = drawerSkeletonHTML();
      return;
    }

    var topHTML = heroHTML(d);

    if (d.tab === 'ai') {
      body.innerHTML = aiPageHTML(d);
      afterDrawerRender();
      return;
    }

    if (d.tab === 'readme') {
      var head = '<div class="readme-head"><svg class="ic"><use href="#i-book"/></svg>' +
        '<span>' + esc((d.readme && d.readme.name) || 'README') + ' · ' + (repo.default_branch || 'main') + '</span>' +
        '<span class="spacer"></span>' +
        '<button class="ghost-btn" style="padding:2px 8px;font-size:11px" data-act="open-readme">原文 ↗</button></div>' +
        '<div id="trBar">' + trBarHTML(d) + '</div>';

      var content;
      if (!d.readme) content = drawerSkeletonHTML();
      else if (d.readme.error) content = '<div class="drawer-empty"><svg class="ic"><use href="#i-book"/></svg><br>' + esc(d.readme.error) + '</div>';
      else if (!d.readme.html || d.readme.html.trim().length < 4) content = '<div class="drawer-empty"><svg class="ic"><use href="#i-book"/></svg><br>README 内容为空。</div>';
      else if (d.readmeLang === 'translated' && d.readme.tr && d.readme.tr.status === 'done') {
        content = '<div class="md">' + d.readme.tr.html + '</div>';
      } else content = '<div class="md">' + d.readme.html + '</div>';

      body.innerHTML = topHTML + head + content;
      afterDrawerRender();
      return;
    }

    if (d.tab === 'about') {
      body.innerHTML = topHTML + aboutHTML(repo, d.languages);
      afterDrawerRender();
      return;
    }

    if (d.tab === 'people') {
      if (!d.contributors) { loadContributors(d.full); return; }
      body.innerHTML = topHTML + contributorsHTML(d.contributors, repo);
      afterDrawerRender();
      return;
    }

    if (d.tab === 'releases') {
      if (!d.releases) { loadReleases(d.full); return; }
      body.innerHTML = topHTML + releasesHTML(d.releases);
      afterDrawerRender();
      return;
    }
  }

  // 图片挂了：收起破图，如果是预览图容器，顺手取消“点击看大图”
  function hideBrokenPreview(img) {
    if (!img || img.tagName !== 'IMG') return;
    // 有 data-og 时先把在线截图换成 GitHub 预览图，并保留可点击放大
    var og = img.getAttribute('data-og');
    if (og) {
      img.removeAttribute('data-og');
      img.src = og;
      img.style.display = '';
      var wrap = img.closest && img.closest('[data-act="img-open"]');
      if (wrap) wrap.setAttribute('data-src', og);
      var hero = img.closest && img.closest('.repo-hero');
      if (hero) {
        var hint = hero.querySelector('.hero-hint');
        if (hint) hint.textContent = (window.I18N ? I18N.t('预览图 · 点击放大') : '预览图 · 点击放大');
      }
      var cap = img.parentNode && img.parentNode.querySelector ? img.parentNode.querySelector('.thumb-cap') : null;
      if (cap) cap.textContent = 'GitHub';
      return;
    }
    img.style.display = 'none';
    var box = img.closest && img.closest('[data-act="img-open"]');
    if (!box) return;
    box.removeAttribute('data-act');
    box.removeAttribute('data-src');
    box.style.cursor = 'default';
    var hint = box.querySelector('.hero-hint');
    if (hint) hint.style.display = 'none';
  }

  // 在线截图被网络拖住时不报错：超时还没出图就回退 GitHub 预览图
  function watchLiveImage(img) {
    if (!img || !img.getAttribute || !img.getAttribute('data-og')) return;
    setTimeout(function () {
      if (!img.isConnected || img.naturalWidth > 0) return;
      if (img.getAttribute('data-og')) hideBrokenPreview(img);
    }, 8000);
  }

  function openImgView(src) {
    if (!src) return;
    var v = $('#imgView');
    if (!v) return;
    var im = v.querySelector('img');
    if (im) { im.src = src; im.alt = ''; }
    v.hidden = false;
  }

  function closeImgView() {
    var v = $('#imgView');
    if (!v || v.hidden) return;
    v.hidden = true;
    var im = v.querySelector('img');
    if (im) im.removeAttribute('src');
  }

  function heroHTML(d) {
    if (!d || !d.full) return '';
    var live = repoLiveImage(d.repo, 1200, 700);
    var src = live || repoPreviewImage(d.full);
    var ogAttr = live ? ' data-og="' + esc(repoPreviewImage(d.full)) + '"' : '';
    return '<div class="repo-hero" data-act="img-open" data-src="' + esc(src) + '" title="点击查看大图">' +
      '<span class="thumb-ph hero-ph">' + esc(d.full) + '</span>' +
      '<img src="' + esc(src) + '" alt="' + esc(d.full + ' 预览图') + '"' + ogAttr + ' loading="eager" referrerpolicy="no-referrer">' +
      '<span class="hero-hint">' + (live ? '运行截图 · 点击放大' : '预览图 · 点击放大') + '</span></div>';
  }

  // 渲染完补三件小事：预览图和 README 图片加载失败就收起，点开看大图，顺手触发总结
  function afterDrawerRender() {
    var d = state.detail;
    var body = $('#drawerBody');
    if (!d || !body) return;

    var hero = body.querySelector('.repo-hero');
    if (hero) {
      var heroImg = hero.querySelector('img');
      if (heroImg && heroImg.complete && heroImg.naturalWidth === 0) hideBrokenPreview(heroImg);
      if (heroImg) watchLiveImage(heroImg);
    }

    $$('.md img', body).forEach(function (im) {
      im.classList.add('zoomable');
      im.onerror = function () { this.style.display = 'none'; };
    });

    if (d.repo && d.tab === 'ai') {
      var qi = document.getElementById('qaInput');
      if (qi) {
        qi.style.height = 'auto';
        qi.style.height = Math.min(qi.scrollHeight || 36, 140) + 'px';
        if (d.qaFocus) {
          d.qaFocus = false;
          qi.focus();
          try { qi.setSelectionRange(qi.value.length, qi.value.length); } catch (e) {}
        }
      }
      if (aiConfig().key && !d.sum && d.readmeDone) loadSummary(d.full);
    }
  }

  function aboutHTML(repo, languages) {
    var topics = repo.topics || [];
    var stats = [
      ['Stars', fmtNum(repo.stargazers_count)],
      ['Forks', fmtNum(repo.forks_count)],
      ['Watchers', fmtNum(repo.subscribers_count || repo.watchers_count)],
      ['Issues', fmtNum(repo.open_issues_count)]
    ];

    var html = '<p class="md" style="font-size:13px">' + esc(repo.description || '作者还没有写描述。') + '</p>';

    if (topics.length) {
      html += '<div class="topics" style="margin:10px 0 4px">';
      topics.forEach(function (t) { html += '<span class="topic">' + esc(t) + '</span>'; });
      html += '</div>';
    }

    html += '<div class="about-grid" style="margin-top:16px">';
    stats.forEach(function (s) {
      html += '<div class="stat-card"><b>' + s[1] + '</b><small>' + s[0] + '</small></div>';
    });
    html += '</div>';

    // 语言分布
    if (languages) {
      var keys = Object.keys(languages);
      var total = 0;
      keys.forEach(function (k) { total += languages[k]; });
      if (total > 0) {
        html += '<div class="section-t">语言构成</div><div class="langbar">';
        keys.forEach(function (k) {
          var pct = (languages[k] / total) * 100;
          if (pct < 2) return;
          html += '<span style="width:' + pct.toFixed(1) + '%;background:' + langColor(k) + '" title="' + esc(k) + ' ' + pct.toFixed(1) + '%"></span>';
        });
        html += '</div><div class="lang-legend">';
        keys.slice(0, 8).forEach(function (k) {
          html += '<span><i style="background:' + langColor(k) + '"></i>' + esc(k) + ' ' + ((languages[k] / total) * 100).toFixed(1) + '%</span>';
        });
        html += '</div>';
      }
    }

    var rows = [];
    rows.push(['默认分支', esc(repo.default_branch || '—')]);
    rows.push(['License', esc((repo.license && repo.license.spdx_id && repo.license.spdx_id !== 'NOASSERTION') ? repo.license.spdx_id : '未声明')]);
    rows.push(['创建于', new Date(repo.created_at).toLocaleDateString('zh-CN')]);
    rows.push(['最近推送', timeAgo(repo.pushed_at)]);
    rows.push(['仓库大小', repo.size ? (repo.size / 1024).toFixed(1) + ' MB' : '—']);
    if (repo.homepage) rows.push(['主页', '<a href="' + esc(repo.homepage) + '" target="_blank" rel="noopener">' + esc(repo.homepage.replace(/^https?:\/\//, '')) + '</a>']);
    if (repo.html_url) {
      rows.push(['仓库地址', '<span class="addr-row">' +
        '<a href="' + esc(repo.html_url) + '" target="_blank" rel="noopener">' + esc(repo.full_name) + '</a>' +
        '<button class="mini-copy" data-copy="' + esc(repo.html_url) + '" data-copy-label="仓库地址" title="复制仓库地址">' +
        '<svg class="ic"><use href="#i-copy"/></svg></button></span>']);
    }
    if (repo.archived) rows.push(['状态', '已归档（只读）']);

    html += '<div class="section-t">仓库信息</div><div class="kv-list">';
    rows.forEach(function (r) {
      html += '<div class="kv"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>';
    });
    html += '</div>';

    if (repo.html_url) {
      var clone = repo.html_url.replace(/\/$/, '') + '.git';
      html += '<div class="section-t">克隆</div>';
      html += '<div class="clone-box"><code>git clone ' + esc(clone) + '</code>' +
        '<button data-copy="' + esc('git clone ' + clone) + '" data-copy-label="克隆命令" title="复制"><svg class="ic"><use href="#i-copy"/></svg></button></div>';
    }

    return html;
  }

  function contributorsHTML(list, repo) {
    if (!list.length) {
      return '<div class="drawer-empty"><svg class="ic"><use href="#i-users"/></svg><br>暂时没有可展示的贡献者数据。</div>';
    }
    var html = '<div class="section-t" style="margin-top:4px">Top 贡献者 · ' + list.length + ' 人</div><div class="contrib-list">';
    list.forEach(function (c) {
      var name = (c.login || 'anonymous');
      html += '<a class="contrib" href="' + esc(c.html_url || ('https://github.com/' + name)) + '" target="_blank" rel="noopener">' +
        '<img src="' + esc(c.avatar_url || '') + '" alt="" loading="lazy">' +
        '<b>' + esc(name) + '</b>' +
        '<span>' + fmtNum(c.contributions) + ' commits</span></a>';
    });
    html += '</div>';
    html += '<div class="section-t">参与贡献</div><p class="md" style="font-size:12.5px">' +
      '这个项目已经有 <b>' + list.length + '</b> 位贡献者。想加入？先读一遍 CONTRIBUTING 指南，从 <a href="' + esc(repo.html_url) + '/issues" target="_blank" rel="noopener">good first issue</a> 开始最省力。</p>';
    return html;
  }

  function releasesHTML(list) {
    if (!list.length) {
      return '<div class="drawer-empty"><svg class="ic"><use href="#i-tag"/></svg><br>这个仓库还没有发布 Release。</div>';
    }
    var html = '<div class="section-t" style="margin-top:4px">最新发布 · ' + list.length + ' 条</div>';
    var full = (state.detail && state.detail.full) || '';
    var branch = (state.detail && state.detail.repo && state.detail.repo.default_branch) || '';
    list.forEach(function (r) {
      var raw = String(r.body || '').trim();
      var cut = raw;
      if (raw.length > 900) {
        cut = raw.slice(0, 900);
        var nl = cut.lastIndexOf('\n');
        if (nl > 300) cut = cut.slice(0, nl);
        cut += '\n\n……';
      }
      var bodyHTML = raw
        ? '<div class="md release-md">' + MiniMark.render(cut, { full: full, branch: branch }) + '</div>'
        : '';
      var assets = (r.assets || []).filter(function (a) { return a && a.browser_download_url; });
      var assetsHTML = '';
      if (assets.length) {
        assetsHTML = '<div class="release-assets">';
        assets.slice(0, 6).forEach(function (a) {
          assetsHTML += '<a href="' + esc(a.browser_download_url) + '" target="_blank" rel="noopener" title="' + esc(a.name || '') + '">' +
            '&darr; ' + esc(a.name || 'asset') + '<small>' + fmtBytes(a.size) + '</small></a>';
        });
        if (assets.length > 6) {
          assetsHTML += '<a href="' + esc(r.html_url) + '" target="_blank" rel="noopener" title="在 GitHub 查看全部附件">+' + (assets.length - 6) + ' 个附件</a>';
        }
        assetsHTML += '</div>';
      }
      html += '<div class="release-item">' +
        '<h4>' + esc(r.name || r.tag_name || '未命名版本') + '</h4>' +
        '<small>' + esc(r.tag_name || '') + ' · ' + (r.published_at ? new Date(r.published_at).toLocaleDateString('zh-CN') : '') +
        (r.prerelease ? ' · 预发布' : '') + '</small>' +
        bodyHTML + assetsHTML +
        '<p class="release-link"><a href="' + esc(r.html_url) + '" target="_blank" rel="noopener" style="color:var(--accent-2);font-size:11.5px">查看完整说明 ↗</a></p>' +
        '</div>';
    });
    return html;
  }

  function openSettings(section) {
    $('#settingsLayer').hidden = false;
    $('#tokenInput').value = load('token', '') || '';
    $('#perPageInput').value = String(state.perPage);
    var theme = load('theme', 'dark');
    $('#themeSelect').value = theme;

    var cfg = aiConfig();
    $('#aiBase').value = cfg.base;
    $('#aiKey').value = cfg.key;
    $('#aiModel').value = cfg.model;
    $('#aiTrAuto').checked = load('trAuto', true) !== false;

    var body = $('.modal-body');
    if (body) body.scrollTop = 0;
    if (section === 'ai') {
      setTimeout(function () {
        var box = $('#aiSettings');
        if (box && box.scrollIntoView) box.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }, 80);
    }
  }

  function closeSettings() { $('#settingsLayer').hidden = true; }

  /* ─────────── 模式切换 ─────────── */
  function goHome() {
    hideChatPage();
    state.mode = 'home';
    state.q = '';
    state.lang = ''; state.sort = 'best'; state.time = ''; state.stars = '';
    state.ai.plan = null;
    state.ai.ranking = null;
    renderAIBanner(null);
    resetType();
    state.page = 1;
    state.items = [];
    state.exhausted = false;
    $('#searchInput').value = '';
    $('#searchClear').hidden = true;
    $('#hero').hidden = false;
    $('#results').innerHTML = '';
    $('#stateBox').hidden = true;
    $('#resultHead').hidden = true;
    $('#loadMoreWrap').hidden = true;
    syncNav();
    renderEntrySeg();
    refreshFilterUI();
    search();
  }

  function setMode(mode, silent) {
    if (mode === 'chat') { showChatPage(); return; }
    hideChatPage();
    if (mode === 'explore' || mode === 'home') { goHome(); return; }

    state.mode = mode;
    state.page = 1;
    state.items = [];
    state.exhausted = false;
    state.ai.plan = null;
    state.ai.ranking = null;
    renderAIBanner(null);

    if (mode === 'favorites' || mode === 'recent') {
      $('#searchInput').value = state.q;
      syncNav();
      renderEntrySeg();
      renderLocalList();
      return;
    }

    $('#hero').hidden = true;
    if (mode === 'trending') {
      state.q = '';
      resetType();
    }
    $('#searchInput').value = state.q;
    $('#searchClear').hidden = !state.q;
    syncNav();
    renderEntrySeg();
    refreshFilterUI();
    if (!silent) search();
  }

  function resetType() {
    state.type = 'repositories';
    $$('.seg').forEach(function (s) {
      s.classList.toggle('on', s.getAttribute('data-type') === 'repositories');
    });
  }

  function syncNav() {
    $$('[data-nav]').forEach(function (el) {
      var v = el.getAttribute('data-nav');
      el.classList.toggle('is-active', v === state.mode || (state.mode === 'home' && v === 'explore'));
    });
    $$('.mnav').forEach(function (el) {
      var v = el.getAttribute('data-nav');
      el.classList.toggle('on', v === state.mode || (state.mode === 'home' && v === 'explore'));
    });
  }

  function refreshFilterUI() {
    $('#fLang').value = state.lang;
    $('#fSort').value = state.sort;
    $('#fTime').value = state.time;
    $('#fStars').value = state.stars;

    var active = !!(state.lang || state.time || state.stars || state.sort !== 'best');
    $('#filterReset').hidden = !active;

    $$('.lang-pill').forEach(function (p) {
      p.classList.toggle('on', p.getAttribute('data-lang') === state.lang);
    });
  }

  function applyFilters() {
    hideChatPage();
    state.lang = $('#fLang').value;
    state.sort = $('#fSort').value;
    state.time = $('#fTime').value;
    state.stars = $('#fStars').value;
    refreshFilterUI();

    if (state.mode === 'favorites' || state.mode === 'recent') state.mode = 'search';

    if (state.mode === 'trending') {
      state.page = 1;
      search();
      return;
    }

    if (!state.q.trim() && !state.lang && !state.time && !state.stars) {
      goHome();
      return;
    }
    state.mode = 'search';
    $('#hero').hidden = true;
    syncNav();
    state.page = 1;
    search();
  }

  /* ─────────── 事件绑定 ─────────── */
  var historyNoteTimer = null;
  var liveSearch = debounce(function () {
    var v = $('#searchInput').value.trim();
    hideChatPage();
    $('#searchClear').hidden = !v;
    if (!v) {
      clearTimeout(historyNoteTimer);
      goHome();
      return;
    }
    // AI 模式下输入不自动请求（每次输入都会烧 API 额度），只在回车 / 点搜索时触发
    if (state.ai.enabled) return;
    state.q = v;
    state.mode = 'search';
    $('#hero').hidden = true;
    syncNav();
    search();
    clearTimeout(historyNoteTimer);
    historyNoteTimer = setTimeout(function () {
      if (state.mode === 'search' && $('#searchInput').value.trim() === v) noteSearch(v);
    }, 1700);
  }, 560);

  function bindEvents() {
    // 图片加载失败就把 img 收起来，留下渐变占位，不留破图
    document.addEventListener('error', function (e) {
      var t = e.target;
      if (t && t.tagName === 'IMG') hideBrokenPreview(t);
    }, true);

    var iv = $('#imgView');
    if (iv) iv.addEventListener('click', closeImgView);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeImgView();
    });

    // 搜索
    var input = $('#searchInput');
    var composing = false;
    input.addEventListener('focus', function () { showSearchHistory(); });
    input.addEventListener('click', function () { showSearchHistory(); });
    input.addEventListener('compositionstart', function () { composing = true; });
    input.addEventListener('compositionend', function () { composing = false; liveSearch(); });
    input.addEventListener('input', function () {
      if (!composing) liveSearch();
      if (input.value.trim()) hideSearchHistory();
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (liveSearch.cancel) liveSearch.cancel();
        clearTimeout(historyNoteTimer);
        var v = input.value.trim();
        state.q = v;
        $('#searchClear').hidden = !v;
        if (!v) { goHome(); return; }
        hideChatPage();
        hideSearchHistory();
        state.mode = 'search';
        noteSearch(v);
        if (state.ai.enabled) { aiSearch(); return; }
        resetType();
        $('#hero').hidden = true;
        syncNav();
        search();
      } else if (e.key === 'Escape') {
        hideSearchHistory();
        input.blur();
      }
    });
    $('#searchClear').addEventListener('click', function () {
      input.value = '';
      $('#searchClear').hidden = true;
      hideSearchHistory();
      goHome();
      input.focus();
    });

    var histPanel = $('#searchHistory');
    if (histPanel) {
      histPanel.addEventListener('click', function (e) {
        var del = e.target.closest('[data-sh-del]');
        if (del) {
          e.preventDefault(); e.stopPropagation();
          removeSearchHistory(del.getAttribute('data-sh-del'));
          return;
        }
        var clear = e.target.closest('[data-sh-clear]');
        if (clear) {
          e.preventDefault();
          saveSearchHistory([]);
          renderSearchHistory();
          return;
        }
        var item = e.target.closest('[data-sh-q]');
        if (item) useSearchQuery(item.getAttribute('data-sh-q'));
      });
      histPanel.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var item = e.target.closest('[data-sh-q]');
        if (!item || e.target.closest('[data-sh-del]')) return;
        e.preventDefault();
        useSearchQuery(item.getAttribute('data-sh-q'));
      });
      document.addEventListener('click', function (e) {
        if (!e.target.closest('#searchWrap')) hideSearchHistory();
      });
    }

    // Chat Agent
    chatScrollerEl = document.querySelector('.scroll-area');
    chatHeadEl = document.querySelector('#chatPage .chat-head');
    if (chatScrollerEl) {
      // 向下滚（看后面的对话）时收起标题栏，向上滚或回到顶部时再露出来
      chatScrollerEl.addEventListener('scroll', function () {
        if (chatScrollTick) return;
        chatScrollTick = true;
        requestAnimationFrame(function () {
          chatScrollTick = false;
          if (!chatHeadEl) return;
          var y = chatScrollerEl.scrollTop;
          if (state.mode !== 'chat') {
            chatHeadEl.classList.remove('tucked');
            chatLastScroll = y;
            return;
          }
          if (y <= 16) chatHeadEl.classList.remove('tucked');
          else if (y > chatLastScroll + 8) chatHeadEl.classList.add('tucked');
          else if (y < chatLastScroll - 8) chatHeadEl.classList.remove('tucked');
          chatLastScroll = y;
        });
      }, { passive: true });
    }
    var chatLogEl = $('#chatLog');
    if (chatLogEl) {
      chatLogEl.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-chat-chip]');
        if (chip) { sendChat(chip.getAttribute('data-chat-chip')); return; }
        var copyBtn = e.target.closest('[data-chat-copy]');
        if (copyBtn) {
          var ci = +copyBtn.getAttribute('data-chat-copy');
          var cm = chatMsgs[ci];
          if (cm) copyText(String(cm.md || cm.content || ''), '回答');
          return;
        }
        var retryBtn = e.target.closest('[data-chat-retry]');
        if (retryBtn) { retryChat(+retryBtn.getAttribute('data-chat-retry')); return; }
        var searchBtn = e.target.closest('[data-chat-search]');
        if (searchBtn) { searchFromChat(searchBtn.getAttribute('data-chat-search')); return; }
        var repoEl = e.target.closest('[data-repo], .repo-link');
        if (repoEl) {
          var full = repoEl.getAttribute('data-repo');
          if (full) { e.preventDefault(); openRepo(full); }
          return;
        }
      });
      chatLogEl.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' || !e.target.closest('.chat-repo')) return;
        var card = e.target.closest('.chat-repo');
        if (card && card.getAttribute('data-repo')) { e.preventDefault(); openRepo(card.getAttribute('data-repo')); }
      });
    }

    var chatInputEl = $('#chatInput');
    if (chatInputEl) {
      chatInputEl.addEventListener('input', function () {
        chatDraft = chatInputEl.value;
        chatInputEl.style.height = 'auto';
        chatInputEl.style.height = Math.min(chatInputEl.scrollHeight || 44, 140) + 'px';
      });
      chatInputEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          e.preventDefault();
          if (chatBusy) return;
          sendChat();
        }
      });
      chatInputEl.addEventListener('blur', function () { chatDraft = chatInputEl.value; saveChat(); });
    }
    if ($('#chatSend')) $('#chatSend').addEventListener('click', function () {
      if (chatBusy) { chatAbort(); return; }
      sendChat();
    });
    if ($('#chatClear')) $('#chatClear').addEventListener('click', clearChat);
    if ($('#chatExport')) $('#chatExport').addEventListener('click', exportChat);
    if ($('#chatSettings')) $('#chatSettings').addEventListener('click', function () { openSettings('ai'); });

    // 历史对话
    if ($('#chatHistory')) $('#chatHistory').addEventListener('click', openChatHist);
    if ($('#chatHistClose')) $('#chatHistClose').addEventListener('click', closeChatHist);
    if ($('#chatHistNew')) $('#chatHistNew').addEventListener('click', function () { closeChatHist(); startNewChat(false); toast('新对话'); });
    if ($('#chatHistClearAll')) $('#chatHistClearAll').addEventListener('click', clearChatHist);
    var histLayer = $('#chatHistLayer');
    if (histLayer) {
      histLayer.addEventListener('click', function (e) {
        if (e.target === histLayer) closeChatHist();
      });
    }
    var histList = $('#chatHistList');
    if (histList) {
      histList.addEventListener('click', function (e) {
        var del = e.target.closest('[data-chat-hist-del]');
        if (del) { e.stopPropagation(); deleteChatHist(del.getAttribute('data-chat-hist-del')); return; }
        var item = e.target.closest('[data-chat-hist]');
        if (item) loadChatSession(item.getAttribute('data-chat-hist'));
      });
    }

    // 类型切换
    $('#typeSeg').addEventListener('click', function (e) {
      var btn = e.target.closest('.seg');
      if (!btn) return;
      var type = btn.getAttribute('data-type');
      if (type === state.type) return;
      if (type === 'users' && state.ai.enabled) toggleAI(false, true);
      state.type = type;
      $$('.seg').forEach(function (s) { s.classList.toggle('on', s === btn); });
      if (!state.q.trim()) { toast('先输入一个关键词'); return; }
      state.mode = 'search';
      $('#hero').hidden = true;
      syncNav();
      state.page = 1;
      search();
    });

    // AI 搜索开关
    $('#aiToggle').addEventListener('click', function () { toggleAI(); });

    // 筛选
    ['#fLang', '#fSort', '#fTime', '#fStars'].forEach(function (sel) {
      $(sel).addEventListener('change', applyFilters);
    });
    $('#filterReset').addEventListener('click', function () {
      state.lang = ''; state.sort = 'best'; state.time = ''; state.stars = '';
      refreshFilterUI();
      if (state.q.trim()) { state.mode = 'search'; search(); }
      else goHome();
    });

    // 侧栏导航
    document.addEventListener('click', function (e) {
      var nav = e.target.closest('[data-nav]');
      if (nav) { e.preventDefault(); setMode(nav.getAttribute('data-nav')); return; }

      var aiEntry = e.target.closest('[data-ai-entry]');
      if (aiEntry) { e.preventDefault(); toggleAI(true); return; }

      var aiAct = e.target.closest('[data-ai-act]');
      if (aiAct) {
        e.preventDefault();
        var aiActName = aiAct.getAttribute('data-ai-act');
        if (aiActName === 'rerun' || aiActName === 'retry') aiSearch();
        else if (aiActName === 'rank') aiRank();
        else if (aiActName === 'openai') openSettings('ai');
        else if (aiActName === 'plain') {
          state.ai.plan = null;
          renderAIBanner(null);
          $('#stateBox').hidden = true;
          search();
        }
        return;
      }

      // AI 理解条里的条件：关键词 chip 拿去做手动搜索，其它 chip 点一下移除并重搜
      var aiKw = e.target.closest('[data-ai-kw]');
      if (aiKw && state.ai.plan) {
        e.preventDefault();
        var kws = state.ai.plan.keywords;
        toggleAI(false, true);
        input.value = kws;
        state.q = kws;
        $('#searchClear').hidden = false;
        state.mode = 'search';
        $('#hero').hidden = true;
        syncNav();
        search({ reset: true });
        toast('已改用 AI 给的关键词，可自行微调');
        return;
      }

      var aiDrop = e.target.closest('[data-ai-drop]');
      if (aiDrop && state.ai.plan) {
        e.preventDefault();
        var kind = aiDrop.getAttribute('data-ai-drop');
        var plan = state.ai.plan;
        if (kind === 'topic') {
          var tp = aiDrop.getAttribute('data-topic');
          plan.topics = (plan.topics || []).filter(function (x) { return x !== tp; });
        } else if (kind === 'exclude') {
          var wd = aiDrop.getAttribute('data-word');
          plan.exclude = (plan.exclude || []).filter(function (x) { return x !== wd; });
        } else if (kind === 'lang') {
          plan.language = ''; state.lang = ''; refreshFilterUI();
        } else if (kind === 'stars') {
          plan.minStars = 0; state.stars = ''; refreshFilterUI();
        } else if (kind === 'sort') {
          plan.sort = 'best'; state.sort = 'best'; refreshFilterUI();
        }
        plan.relaxed = false;
        plan.relaxed2 = false;
        renderAIBanner(plan);
        search({ reset: true });
        return;
      }

      var quick = e.target.closest('[data-quick]');
      if (quick) { e.preventDefault(); quickSearch(quick.getAttribute('data-quick')); return; }

      var hchip = e.target.closest('.hchip');
      if (hchip) {
        e.preventDefault();
        resetType();
        input.value = hchip.getAttribute('data-query');
        state.q = input.value;
        $('#searchClear').hidden = false;
        setMode('search');
        return;
      }

      var entry = e.target.closest('[data-entry]');
      if (entry) { e.preventDefault(); openTrending(entry.getAttribute('data-entry')); return; }

      var lp = e.target.closest('.lang-pill');
      if (lp) {
        var l = lp.getAttribute('data-lang');
        state.lang = state.lang === l ? '' : l;
        refreshFilterUI();
        if (state.q.trim()) { state.mode = 'search'; search(); }
        else if (state.mode === 'trending') search();
        else setMode('trending');
        return;
      }

      var card = e.target.closest('.repo-card');
      if (card && !e.target.closest('[data-fav],[data-act],[data-copy]')) {
        openRepo(card.getAttribute('data-repo')); return;
      }

      var ucard = e.target.closest('.user-card');
      if (ucard) {
        var login = ucard.getAttribute('data-user');
        input.value = 'user:' + login;
        state.q = input.value;
        state.type = 'repositories';
        $$('.seg').forEach(function (s) { s.classList.toggle('on', s.getAttribute('data-type') === 'repositories'); });
        setMode('search');
        return;
      }

      var favBtn = e.target.closest('[data-fav]');
      if (favBtn) {
        e.stopPropagation();
        var full = favBtn.getAttribute('data-fav');
        var found = null;
        for (var i = 0; i < state.items.length; i++) {
          if (state.items[i].full_name === full) { found = state.items[i]; break; }
        }
        if (!found) for (var j = 0; j < state.favorites.length; j++) {
          if (state.favorites[j].full_name === full) { found = state.favorites[j]; break; }
        }
        if (found) toggleFav(found);
        return;
      }

      // README 正文里的图片点一下看大图
      if (e.target.tagName === 'IMG' && e.target.closest('#drawerBody .md') && e.target.getAttribute('src')) {
        e.preventDefault();
        openImgView(e.target.getAttribute('src'));
        return;
      }

      // 卡片键盘/点击代理里的操作按钮
      var actBtn = e.target.closest('[data-act]');
      if (actBtn) {
        var act = actBtn.getAttribute('data-act');
        if (act === 'open-settings') openSettings();
        else if (act === 'img-open') {
          openImgView(actBtn.getAttribute('data-src'));
        } else if (act === 'sum-redo' && state.detail) {
          loadSummary(state.detail.full, true);
        } else if (act === 'sum-copy' && state.detail && state.detail.sum && state.detail.sum.md) {
          copyText(state.detail.sum.md, 'AI 总结');
        } else if (act === 'qa-send') {
          sendQa();
        } else if (act === 'qa-ask') {
          sendQa(actBtn.getAttribute('data-q') || '');
        } else if (act === 'retry') search();
        else if (act === 'go-home') goHome();
        else if (act === 'clear-filters') {
          state.q = ''; input.value = ''; $('#searchClear').hidden = true;
          state.lang = ''; state.sort = 'best'; state.time = ''; state.stars = '';
          refreshFilterUI(); goHome();
        } else if (act === 'tr-run' && state.detail) {
          translateReadme(state.detail.full, true);
        } else if (act === 'tr-redo' && state.detail) {
          translateReadme(state.detail.full, true, true);
        } else if (act === 'tr-fix' && state.detail) {
          translateReadme(state.detail.full, true, 'fix');
        } else if (act === 'tr-cancel' && state.detail) {
          var ltk = state.detail.readme && state.detail.readme.tr;
          if (ltk && ltk.ctrl && !ltk.ctrl.signal.aborted) {
            ltk.ctrl.abort();
            toast('已停止，手上这段收尾就结束');
          }
        } else if (act === 'tr-toggle' && state.detail) {
          var tr = state.detail.readme && state.detail.readme.tr;
          if (!tr) return;
          // 翻译进行中也能切：已翻好的段仍是中文，切回原文只是先不看
          if (tr.status !== 'done' && !(tr.status === 'loading' && tr.chunks)) {
            toast('译文还没准备好', true);
            return;
          }
          state.detail.readmeLang = state.detail.readmeLang === 'translated' ? 'original' : 'translated';
          renderDrawerTab();
        } else if (act === 'tr-settings') {
          openSettings('ai');
        } else if (act === 'open-readme' && state.detail && state.detail.repo) {
          window.open(state.detail.repo.html_url, '_blank', 'noopener');
        }
        return;
      }

      var copyBtn = e.target.closest('[data-copy]');
      if (copyBtn) {
        var cp = copyBtn.getAttribute('data-copy');
        if (cp) copyText(cp, copyBtn.getAttribute('data-copy-label') || '');
        return;
      }
    });

    // 卡片键盘可达
    document.addEventListener('keydown', function (e) {
      var card = e.target.closest && e.target.closest('.repo-card');
      if (card && e.target === card && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        openRepo(card.getAttribute('data-repo'));
      }
    });

    // 视图切换
    $('#viewToggle').addEventListener('click', function () {
      state.view = state.view === 'grid' ? 'list' : 'grid';
      applyView();
      store('view', state.view);
    });

    // 主题
    $('#themeToggle').addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme');
      setTheme(current === 'dark' ? 'light' : 'dark', true);
    });

    // 载入更多（手动点击时解除失败后的暂停）
    $('#loadMoreBtn').addEventListener('click', function () {
      loadPaused = false;
      loadMore();
    });

    // 手气不错
    $('#randomBtn').addEventListener('click', randomPick);

    // 抽屉
    $('#drawerClose').addEventListener('click', closeDrawer);
    $('#overlay').addEventListener('click', closeDrawer);
    $('#drawerOpen').addEventListener('click', function () {
      var url = this.getAttribute('data-url') || (state.detail && state.detail.repo && state.detail.repo.html_url);
      if (url) window.open(url, '_blank', 'noopener');
    });
    $('#drawerStar').addEventListener('click', function () {
      if (state.detail && state.detail.repo) toggleFav(state.detail.repo);
    });

    $('#drawerTabs').addEventListener('click', function (e) {
      var tab = e.target.closest('.dtab');
      if (!tab || !state.detail) return;
      var id = tab.getAttribute('data-tab');
      if (state.detail.tab !== id) state.detail.qaFocus = (id === 'ai');
      state.detail.tab = id;
      renderDrawerTab();
    });

    // 问答输入：存草稿、跟着内容长高、Enter 发送
    $('#drawerBody').addEventListener('input', function (e) {
      var t = e.target;
      if (!t || t.id !== 'qaInput') return;
      if (state.detail) state.detail.qaDraft = t.value;
      t.style.height = 'auto';
      t.style.height = Math.min(t.scrollHeight || 36, 140) + 'px';
    });

    $('#drawerBody').addEventListener('keydown', function (e) {
      var t = e.target;
      if (!t || t.id !== 'qaInput') return;
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        sendQa();
      }
    });

    // 设置
    $('#openSettings').addEventListener('click', openSettings);
    $('#mSettings').addEventListener('click', openSettings);
    $('#settingsClose').addEventListener('click', closeSettings);
    $('#settingsLayer').addEventListener('click', function (e) {
      if (e.target === this) closeSettings();
    });
    $('#settingsSave').addEventListener('click', function () {
      var token = $('#tokenInput').value.trim();
      var tokenBad = token && !/^(ghp_|github_pat_)/.test(token);
      if (tokenBad) token = '';
      store('token', token);
      state.perPage = +$('#perPageInput').value || 30;
      store('perPage', state.perPage);
      saveAIConfig({
        base: $('#aiBase').value.trim() || 'https://api.openai.com/v1',
        key: $('#aiKey').value.trim(),
        model: $('#aiModel').value.trim() || 'gpt-4o-mini'
      });
      store('trAuto', $('#aiTrAuto').checked);
      setTheme($('#themeSelect').value, true);
      closeSettings();
      toast(tokenBad ? 'Token 格式不对（应以 ghp_ 或 github_pat_ 开头），本次已忽略；其它设置已保存' : '设置已保存', tokenBad);
      refreshQuota();
      if (state.mode === 'search' || state.mode === 'trending') search();
    });

    $('#aiTest').addEventListener('click', testAIConnection);
    $('#tokenTest').addEventListener('click', testToken);
    $$('.ai-presets button').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = AI_PRESETS[b.getAttribute('data-preset')];
        if (!p) return;
        $('#aiBase').value = p.base;
        $('#aiModel').value = p.model;
        toast('已填入 ' + b.textContent + ' 的接口与模型，填上 Key 后点测试连接');
      });
    });
    $('#clearCache').addEventListener('click', function () {
      pruneCache(1);
      toast('请求缓存已清空');
    });
    $('#clearFav').addEventListener('click', function () {
      if (!window.confirm('确定清空全部收藏吗？此操作不可撤销。')) return;
      state.favorites = [];
      store('fav', []);
      renderFavCount();
      refreshFavButtons();
      if (state.mode === 'favorites') renderLocalList();
      toast('收藏已清空');
    });

    // 配额提示
    $('#quotaChip').addEventListener('click', function () {
      var s = state.quota.search, c = state.quota.core;
      toast('配额：搜索 ' + (s ? s.remaining + '/' + s.limit : '—') + '，核心 ' + (c ? c.remaining + '/' + c.limit : '—') +
        (load('token', '') ? '（已配置 Token）' : '（匿名访问）'));
    });

    // 滚动：进度 + 自动加载
    var ticking = false;
    $('#scrollArea').addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var el = $('#scrollArea');
        var ratio = el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight);
        var bar = $('#scrollProgress');
        if (bar.style.opacity !== '0') bar.style.width = Math.min(100, 6 + ratio * 94) + '%';

        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 620) {
          if (!state.loading && state.items.length && !state.exhausted &&
              state.mode !== 'favorites' && state.mode !== 'recent') loadMore();
        }
      });
    });

    // 全局快捷键
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== input && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
        e.preventDefault(); input.focus(); input.select();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); input.focus(); input.select();
      }
      if (e.key === 'Escape') {
        if (!$('#settingsLayer').hidden) closeSettings();
        else if ($('#drawer').classList.contains('open')) closeDrawer();
      }
    });

    // 窗口尺寸变化重算视图（窄屏强制列表，回到宽屏要能切回卡片）
    window.addEventListener('resize', function () {
      applyView();
    });
  }

  function quickSearch(kind) {
    var map = {
      ai: 'AI LLM 大模型',
      web: 'frontend ui components',
      cli: 'developer tools cli',
      learn: 'interview learning roadmap'
    };
    var q = map[kind] || kind;
    if (state.ai.enabled) toggleAI(false, true);
    resetType();
    $('#searchInput').value = q;
    state.q = q;
    $('#searchClear').hidden = false;
    state.mode = 'search';
    noteSearch(q);
    hideSearchHistory();
    $('#hero').hidden = true;
    syncNav();
    search();
  }

  function openTrending(entry) {
    state.entry = entry;
    state.mode = 'trending';
    state.page = 1;
    state.items = [];
    state.exhausted = false;
    state.ai.plan = null;
    state.ai.ranking = null;
    renderAIBanner(null);
    resetType();
    $('#hero').hidden = true;
    syncNav();
    refreshFilterUI();
    renderEntrySeg();
    search();
  }

  function renderEntrySeg() {
    var seg = $('#entrySeg');
    if (!seg) return;
    seg.hidden = state.mode !== 'trending';
    $$('button', seg).forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-entry') === state.entry);
    });
  }

  async function randomPick() {
    try {
      var randPage = 1 + Math.floor(Math.random() * 4);
      var data = await api('/search/repositories', {
        q: 'stars:>2000 archived:false',
        sort: 'stars', order: 'desc',
        per_page: 30, page: randPage
      }, 300000);
      var items = data.items || [];
      if (!items.length) { toast('没抽到，再试一次', true); return; }
      var pick = items[Math.floor(Math.random() * items.length)];
      openRepo(pick.full_name, pick);
    } catch (e) {
      toast(e.kind === 'rate' ? '额度用完了，稍后再试' : '抽取失败，请重试', true);
    }
  }

  /* ─────────── 主题 ─────────── */
  function setTheme(mode, persist) {
    var actual = mode;
    if (mode === 'auto') {
      actual = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    document.documentElement.setAttribute('data-theme', actual);
    var icon = $('#themeToggle').querySelector('use');
    if (icon) icon.setAttribute('href', actual === 'dark' ? '#i-moon' : '#i-sun');
    if (persist) store('theme', mode);
    var sel = $('#themeSelect');
    if (sel && sel.value !== mode) sel.value = mode;
  }

  function applyView() {
    var grid = $('#results');
    var mobile = window.innerWidth < 720;
    var view = mobile ? 'grid' : state.view;
    grid.classList.toggle('is-list', view === 'list');
    var icon = $('#viewToggle').querySelector('use');
    if (icon) icon.setAttribute('href', view === 'list' ? '#i-list' : '#i-grid');
    $('#viewHint').textContent = view === 'list' ? '列表视图' : '卡片视图';
    applyAIUI();
  }

  /* ─────────── 初始化 ─────────── */
  function buildLangUI() {
    var cloud = $('#langCloud');
    var select = $('#fLang');
    var html = '';
    LANGS.slice(0, 14).forEach(function (l) {
      html += '<button class="lang-pill" data-lang="' + l + '"><i style="background:' + langColor(l) + '"></i>' + l + '</button>';
    });
    cloud.innerHTML = html;

    LANGS.forEach(function (l) {
      var opt = document.createElement('option');
      opt.value = l; opt.textContent = l;
      select.appendChild(opt);
    });
  }

  function init() {
    state.favorites = load('fav', []) || [];
    state.recent = load('recent', []) || [];
    state.searchHistory = getSearchHistory();
    state.perPage = load('perPage', 30) || 30;
    state.view = load('view', 'grid') || 'grid';
    state.ai.enabled = !!load('aiOn', false);

    setTheme(load('theme', 'dark'), false);
    buildLangUI();
    bindEvents();
    applyView();
    applyAIUI();
    renderFavCount();
    refreshFilterUI();

    // 默认优先显示深色，跟随系统则按系统
    var themePref = load('theme', 'dark');
    if (themePref === 'auto') setTheme('auto', false);

    refreshQuota();
    goHome();
  }

  // 界面语言切换后：已经生成的总结/译文若还是旧语言，就作废并按新语言重来
  document.addEventListener('ug:lang', function (e) {
    var lang = (e && e.detail && e.detail.lang) || aiOutputLang();
    renderSearchHistory();
    var d = state.detail;
    var settings = document.getElementById('settingsLayer');
    if (!d && state.ai && state.ai.plan && state.ai.enabled && state.q &&
        (!settings || settings.hidden)) {
      state.ai.plan = null;
      state.ai.ranking = null;
      setTimeout(function () { aiSearch(); }, 300);
    }
    if (!d) return;

    if (d.sum && d.sum.lang && d.sum.lang !== lang) {
      d.sum = null;
      if (d.tab === 'ai' && d.full) loadSummary(d.full, false);
      else refreshSumUI(d);
    }

    var r = d.readme;
    if (r && r.tr && r.tr.lang && r.tr.lang !== lang) {
      if (r.tr.status === 'loading' && r.tr.ctrl) { try { r.tr.ctrl.abort(); } catch (x) {} }
      r.tr = null;
      d.readmeLang = 'original';
      if (d.tab === 'readme') renderDrawerTab(); else updateTrBar();
      if (r.text && load('trAuto', true) !== false && aiConfig().key) translateReadme(d.full);
    }
  });

  // 主题变化跟随
  try {
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', function () {
      if (load('theme', 'dark') === 'auto') setTheme('auto', false);
    });
  } catch (e) {}

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

