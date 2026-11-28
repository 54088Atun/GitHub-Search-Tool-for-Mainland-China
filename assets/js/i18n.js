/* ═══════════════════════════════════════════════════════════
   USE GITHUB — 界面语言层（零依赖）
   · 以「中文原文」为 key 做精确整串匹配，只翻译界面文案，
     不会碰仓库名、README、聊天正文。
   · 支持 10 种界面语言：简体中文 / 繁體中文 / English / 日本語 / 한국어 /
     Français / Deutsch / Español / Русский / Português。
   · DOM 变化自动补翻（搜索结果、弹窗、流式输出都能跟上）。
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var STORE_KEY = 'ug:lang';
  var LANGS = [
    { code: 'zh-CN', label: '简体中文', short: '中' },
    { code: 'zh-TW', label: '繁體中文', short: '繁' },
    { code: 'en', label: 'English', short: 'EN' },
    { code: 'ja', label: '日本語', short: 'JA' },
    { code: 'ko', label: '한국어', short: 'KO' },
    { code: 'fr', label: 'Français', short: 'FR' },
    { code: 'de', label: 'Deutsch', short: 'DE' },
    { code: 'es', label: 'Español', short: 'ES' },
    { code: 'ru', label: 'Русский', short: 'RU' },
    { code: 'pt', label: 'Português', short: 'PT' }
  ];

  var DICT = {
    en: {
      /* 侧栏 */
      '开源宇宙导航': 'GitHub explorer',
      '浏览': 'Browse',
      '探索发现': 'Explore',
      '趋势榜单': 'Trending',
      'AI 搜索': 'AI Search',
      '我的收藏': 'Favorites',
      '最近浏览': 'Recent',
      '快捷检索': 'Quick search',
      'AI / 大模型': 'AI / LLMs',
      '前端与设计': 'Frontend & Design',
      '开发者工具': 'Dev tools',
      '学习与面试': 'Learning & Interviews',
      '热门语言': 'Popular languages',
      '设置': 'Settings',
      '读取配额…': 'Reading quota…',
      '配额读取中…': 'Loading quota…',
      '未填写 Token · 匿名配额': 'No token · anonymous quota',
      '已配置只读 Token': 'Read-only token configured',

      /* 顶栏 / 移动导航 */
      '搜索仓库 / 用户，或直接写 GitHub 语法：language:go stars:>1000': 'Search repos / users, or type GitHub syntax: language:go stars:>1000',
      '仓库': 'Repos',
      '用户': 'Users',
      '清空': 'Clear',
      '切换视图：卡片 / 列表': 'Switch view: cards / list',
      '切换明暗主题': 'Toggle light / dark theme',
      'AI 搜索：用一句话描述你要找的项目（自然语言转检索条件）': 'AI search: describe the project you want in one sentence',
      '界面语言': 'Language',
      '切换界面语言': 'Switch interface language',
      '探索': 'Explore',
      '趋势': 'Trending',
      '对话': 'Chat',
      '收藏': 'Favorites',
      '最近': 'Recent',
      '搜索类型': 'Search type',

      /* 首屏 */
      '覆盖 GitHub 4 亿+ 公开仓库 · 实时检索': '400M+ public GitHub repos · live search',
      '在开源的宇宙里': 'In the open-source universe',
      '找到下一个好项目': 'find your next great project',
      '不用记住仓库名，用一句话描述你想要的东西。支持语言、星标、更新时间与 GitHub 原生检索语法。':
        'No need to remember repo names — just describe what you want. Language, stars, update time and native GitHub syntax are all supported.',
      '本地大模型': 'Local LLMs',
      '后台模板': 'Admin templates',
      '爬虫入门': 'Web scraping 101',
      '自建服务': 'Self-hosting',
      'Awesome 清单': 'Awesome lists',
      '今日新星': 'Rising today',
      '24 小时内创建、star 增长最快': 'Created within 24h, fastest star growth',
      '本周热门': 'Hot this week',
      '一周内高活跃、最受关注的仓库': 'Most active and watched repos this week',
      '历史最热': 'All-time greats',
      '全站 star 总数排名前列': 'Top repos by total stars',
      '进入': 'Open',

      /* 筛选条 */
      '语言': 'Language',
      '全部语言': 'All languages',
      '排序': 'Sort',
      '最佳匹配': 'Best match',
      '星标最多': 'Most stars',
      'Fork 最多': 'Most forks',
      '最近更新': 'Recently updated',
      '更新于': 'Updated',
      '不限时间': 'Any time',
      '最近 7 天': 'Last 7 days',
      '最近 30 天': 'Last 30 days',
      '最近 3 个月': 'Last 3 months',
      '最近 1 年': 'Last year',
      '星标': 'Stars',
      '不限': 'Any',
      '重置筛选': 'Reset filters',
      '加载更多': 'Load more',
      '手气不错': "I'm feeling lucky",
      '搜索结果': 'Search results',
      '卡片视图': 'Card view',
      '列表视图': 'List view',

      /* Chat Agent */
      '跟它聊聊开源': 'Talk open source with it',
      '找项目、做选型、问某个库怎么上手。它列出的': 'Find projects, compare options, ask how a library works. Click the',
      '点一下就进详情页。': 'it lists to open its detail page.',
      '切换后整个界面的菜单、按钮与提示会立即更新，仓库内容保持原文。':
        'Menus, buttons and hints switch instantly; repository content stays in its original language.',
      '历史对话': 'History',
      '导出对话': 'Export',
      '清空对话': 'Clear chat',
      'AI 设置': 'AI settings',
      '发送': 'Send',
      '清空全部历史': 'Clear all history',
      '新对话': 'New chat',
      '关闭': 'Close',
      '比如：帮我找 3 个适合上手的 Go 微服务框架': 'e.g. find 3 beginner-friendly Go microservice frameworks',
      'Enter 发送 · Shift + Enter 换行 · 离开这一页会自动开新对话，旧的存进「历史对话」':
        'Enter to send · Shift + Enter for a newline · leaving this page starts a new chat; the old one is archived in History',
      '你好，我是这个站里的 Chat Agent。': "Hi, I'm the Chat Agent of this site.",
      '推荐 3 个值得读源码的前端项目': 'Recommend 3 frontend projects worth reading',
      '帮我找 3 个新手友好的 Rust 项目': 'Find 3 beginner-friendly Rust projects',
      'React 和 Vue 现在怎么选': 'React vs Vue — which should I pick?',
      '这个网站怎么用': 'How do I use this site?',
      '推荐项目时它会直接甩出项目卡片（带星标、语言、预览图），点卡片就进详情页看 README、AI 总结和中文翻译。也可以问选型、问概念、问怎么上手。':
        'When it recommends, it renders real repo cards (stars, language, preview image); tap one to open the README, AI summary and AI translation. You can also ask for comparisons, concepts or getting-started tips.',
      '「推荐 3 个值得读源码的 React 生态项目」→ 卡片直接出来':
        '“Recommend 3 React projects worth reading” → cards appear right away',
      '「Rust 的 async 运行时怎么选」→ 讲清差别':
        '“Which async runtime for Rust?” → a clear comparison',
      '「帮我起个搜索词：想找轻量博客框架」→ 一键去站内搜':
        '“Give me a search phrase for lightweight blog frameworks” → jump straight to search',
      '数据实时来自 GitHub REST API v3': 'Live data from GitHub REST API v3',
      '仅检索公开仓库': 'Public repositories only',
      '本地收藏与缓存，不上传任何数据': 'Favorites and cache stay local — nothing is uploaded',

      /* 详情抽屉 */
      '仓库详情': 'Repository',
      '概览': 'Overview',
      'AI 助手': 'AI assistant',
      '贡献者': 'Contributors',
      '复制仓库地址': 'Copy repository URL',
      '在 GitHub 打开': 'Open on GitHub',
      '收藏': 'Star',
      '原文 ↗': 'Source ↗',
      '看原文': 'Show original',
      '看译文': 'Show translation',
      '预览图 · 点击放大': 'Preview · click to zoom',
      '连不上 AI 接口。检查地址是否正确、网络是否可达，以及服务商是否允许浏览器直连（CORS）。':
        'Cannot reach the AI endpoint. Check the URL, your network, and whether the provider allows direct browser calls (CORS).',

      /* 设置 */
      'GitHub Personal Access Token': 'GitHub Personal Access Token',
      '可选': 'optional',
      '去创建一个 token ↗': 'Create a token ↗',
      '兼容 OpenAI Chat Completions 接口': 'OpenAI Chat Completions compatible',
      'API 地址': 'API base URL',
      'API Key': 'API key',
      '模型': 'Model',
      '测试连接': 'Test connection',
      '常用：': 'Presets: ',
      '打开项目时自动把 README 翻译成当前界面语言': 'Auto-translate READMEs into your interface language when opening a repo',
      '每页条数': 'Per page',
      '主题': 'Theme',
      '深色': 'Dark',
      '浅色': 'Light',
      '跟随系统': 'System',
      '本地数据': 'Local data',
      '清空请求缓存': 'Clear request cache',
      '清空收藏': 'Clear favorites',
      '保存设置': 'Save settings',
      '未填写时匿名访问：搜索 10 次/分钟、其余接口 60 次/小时。填入只读 token（无需任何 scope）后搜索提升至 30 次/分钟、接口 5000 次/小时。token 只保存在本机浏览器。':
        'Without a token: 10 searches/min and 60 API calls/hour. A read-only token (no scope needed) raises this to 30 searches/min and 5,000 calls/hour. The token stays in this browser only.',
      'Key 只保存在本机浏览器，请求直接发往你填写的地址，不经过任何中间服务。开启 AI 搜索后，一句「想要一个能本地跑的中文大模型」就会被转成对应的检索条件。':
        'The key is stored in this browser only and requests go straight to the endpoint you entered. With AI search on, a sentence like “a Chinese LLM I can run locally” becomes real search filters.',

      /* 登录 */
      '欢迎回来': 'Welcome back',
      '登录 USE GITHUB，继续在开源的宇宙里找项目。': 'Sign in to keep exploring the open-source universe.',
      '账号': 'Account',
      '密码': 'Password',
      '记住登录': 'Keep me signed in',
      '显示密码': 'Show password',
      '隐藏密码': 'Hide password',
      '登录': 'Sign in',
      '账号或密码不正确，请重试。': 'Incorrect account or password, please try again.',
      '请输入账号和密码。': 'Please enter your account and password.',
      '本地演示登录': 'Local demo sign-in',
      '账户与密码只保存在本机浏览器，不会上传。': 'Accounts and passwords stay in this browser and are never uploaded.',
      '账户与密码只保存在本机浏览器，不会上传。内置账号：': 'Accounts and passwords stay in this browser and are never uploaded. Built-in account:',
      '内置账号': 'Built-in account',
      '退出登录': 'Sign out',
      '当前登录': 'Signed in as',
      '账户': 'Accounts',
      '账户只保存在本机浏览器': 'Stored in this browser only',
      '暂无其他账户': 'No other accounts yet',
      '添加账户': 'Add account',
      '新账号': 'New account',
      '密码（至少 6 位）': 'Password (6+ characters)',
      '显示名称（可选）': 'Display name (optional)',
      '账号至少 3 个字符。': 'Account must be at least 3 characters.',
      '3-20 位字母 / 数字 / _ . -': '3–20 letters / digits / _ . -',
      '不填就用账号名': 'Defaults to the account name',
      '逐段翻译，整篇都会翻完，代码块和链接保持原样；超长文档最多翻前 20000 字符':
        'Segment-by-segment translation covers the whole README; code blocks and links stay untouched. Very long files are capped at the first 20,000 characters.',
      '密码至少 6 个字符。': 'Password must be at least 6 characters.',
      '输入账号': 'Account name',
      '输入密码': 'Password',
      '账号至少 3 个字符，只能是字母、数字、下划线、点或连字符':
        'Account must be 3–20 characters: letters, digits, underscore, dot or hyphen',
      '密码至少 6 个字符': 'Password must be at least 6 characters',
      '内置账号不可删除': 'The built-in account cannot be deleted',
      '不能删除当前登录的账号': 'You cannot delete the account you are signed in with',
      '该账号已存在': 'That account already exists',
      '该账号已存在。': 'That account already exists.',
      '账户已添加': 'Account added',
      '已删除账户': 'Account removed',
      '不能删除当前登录的账号。': 'You cannot remove the account you are signed in with.',
      '内置账号不可删除。': 'The built-in account cannot be removed.',
      '已退出登录': 'Signed out',
      '删除': 'Remove',
      '当前账号': 'Current',
      '点击任意处关闭': 'Click anywhere to close'
    },

    'zh-TW': {
      '开源宇宙导航': '開源宇宙導航',
      '浏览': '瀏覽',
      '探索发现': '探索發現',
      '趋势榜单': '趨勢榜單',
      'AI 搜索': 'AI 搜尋',
      '最近浏览': '最近瀏覽',
      '快捷检索': '快捷檢索',
      '前端与设计': '前端與設計',
      '开发者工具': '開發者工具',
      '学习与面试': '學習與面試',
      '热门语言': '熱門語言',
      '设置': '設定',
      '读取配额…': '讀取配額…',
      '配额读取中…': '配額讀取中…',
      '未填写 Token · 匿名配额': '未填寫 Token · 匿名配額',
      '已配置只读 Token': '已設定唯讀 Token',
      '搜索仓库 / 用户，或直接写 GitHub 语法：language:go stars:>1000': '搜尋倉庫 / 使用者，或直接寫 GitHub 語法：language:go stars:>1000',
      '仓库': '倉庫',
      '用户': '使用者',
      '清空': '清空',
      '切换视图：卡片 / 列表': '切換檢視：卡片 / 列表',
      '切换明暗主题': '切換明暗主題',
      'AI 搜索：用一句话描述你要找的项目（自然语言转检索条件）': 'AI 搜尋：用一句話描述你要找的專案（自然語言轉檢索條件）',
      '界面语言': '介面語言',
      '切换界面语言': '切換介面語言',
      '探索': '探索',
      '趋势': '趨勢',
      '对话': '對話',
      '最近': '最近',
      '搜索类型': '搜尋類型',
      '覆盖 GitHub 4 亿+ 公开仓库 · 实时检索': '覆蓋 GitHub 4 億+ 公開倉庫 · 即時檢索',
      '在开源的宇宙里': '在開源的宇宙裡',
      '找到下一个好项目': '找到下一個好專案',
      '不用记住仓库名，用一句话描述你想要的东西。支持语言、星标、更新时间与 GitHub 原生检索语法。':
        '不用記住倉庫名，用一句話描述你想要的東西。支援語言、星標、更新時間與 GitHub 原生檢索語法。',
      '本地大模型': '本地大模型',
      '后台模板': '後台模板',
      '爬虫入门': '爬蟲入門',
      '自建服务': '自建服務',
      '今日新星': '今日新星',
      '24 小时内创建、star 增长最快': '24 小時內建立、star 成長最快',
      '本周热门': '本週熱門',
      '一周内高活跃、最受关注的仓库': '一週內高活躍、最受關注的倉庫',
      '历史最热': '歷史最熱',
      '全站 star 总数排名前列': '全站 star 總數排名前列',
      '进入': '進入',
      '语言': '語言',
      '全部语言': '全部語言',
      '排序': '排序',
      '最佳匹配': '最佳匹配',
      '星标最多': '星標最多',
      'Fork 最多': 'Fork 最多',
      '最近更新': '最近更新',
      '更新于': '更新於',
      '不限时间': '不限時間',
      '最近 7 天': '最近 7 天',
      '最近 30 天': '最近 30 天',
      '最近 3 个月': '最近 3 個月',
      '最近 1 年': '最近 1 年',
      '星标': '星標',
      '不限': '不限',
      '重置筛选': '重設篩選',
      '加载更多': '載入更多',
      '手气不错': '手氣不錯',
      '搜索结果': '搜尋結果',
      '卡片视图': '卡片檢視',
      '列表视图': '列表檢視',
      '跟它聊聊开源': '跟它聊聊開源',
      '找项目、做选型、问某个库怎么上手。它列出的': '找專案、做選型、問某個庫怎麼上手。它列出的',
      '点一下就进详情页。': '點一下就進詳情頁。',
      '切换后整个界面的菜单、按钮与提示会立即更新，仓库内容保持原文。':
        '切換後整個介面的選單、按鈕與提示會立即更新，倉庫內容保持原文。',
      '历史对话': '歷史對話',
      '导出对话': '匯出對話',
      '清空对话': '清空對話',
      'AI 设置': 'AI 設定',
      '发送': '傳送',
      '清空全部历史': '清空全部歷史',
      '新对话': '新對話',
      '关闭': '關閉',
      '比如：帮我找 3 个适合上手的 Go 微服务框架': '例如：幫我找 3 個適合上手的 Go 微服務框架',
      'Enter 发送 · Shift + Enter 换行 · 离开这一页会自动开新对话，旧的存进「历史对话」':
        'Enter 傳送 · Shift + Enter 換行 · 離開這一頁會自動開新對話，舊的存進「歷史對話」',
      '你好，我是这个站里的 Chat Agent。': '你好，我是這個站裡的 Chat Agent。',
      '推荐 3 个值得读源码的前端项目': '推薦 3 個值得讀原始碼的前端專案',
      '帮我找 3 个新手友好的 Rust 项目': '幫我找 3 個新手友善的 Rust 專案',
      'React 和 Vue 现在怎么选': 'React 和 Vue 現在怎麼選',
      '这个网站怎么用': '這個網站怎麼用',
      '推荐项目时它会直接甩出项目卡片（带星标、语言、预览图），点卡片就进详情页看 README、AI 总结和中文翻译。也可以问选型、问概念、问怎么上手。':
        '推薦專案時它會直接列出專案卡片（帶星標、語言、預覽圖），點卡片就進詳情頁看 README、AI 總結和 AI 翻譯。也可以問選型、問概念、問怎麼上手。',
      '「推荐 3 个值得读源码的 React 生态项目」→ 卡片直接出来':
        '「推薦 3 個值得讀原始碼的 React 生態專案」→ 卡片直接出來',
      '「Rust 的 async 运行时怎么选」→ 讲清差别':
        '「Rust 的 async 執行時怎麼選」→ 講清差別',
      '「帮我起个搜索词：想找轻量博客框架」→ 一键去站内搜':
        '「幫我起個搜尋詞：想找輕量部落格框架」→ 一鍵去站內搜尋',
      '数据实时来自 GitHub REST API v3': '資料即時來自 GitHub REST API v3',
      '仅检索公开仓库': '僅檢索公開倉庫',
      '本地收藏与缓存，不上传任何数据': '本機收藏與快取，不上傳任何資料',
      '仓库详情': '倉庫詳情',
      '概览': '概覽',
      'AI 助手': 'AI 助手',
      '贡献者': '貢獻者',
      '复制仓库地址': '複製倉庫位址',
      '在 GitHub 打开': '在 GitHub 開啟',
      '收藏': '收藏',
      '原文 ↗': '原文 ↗',
      '看原文': '看原文',
      '看译文': '看譯文',
      '预览图 · 点击放大': '預覽圖 · 點擊放大',
      '连不上 AI 接口。检查地址是否正确、网络是否可达，以及服务商是否允许浏览器直连（CORS）。':
        '連不上 AI 介面。檢查位址是否正確、網路是否可達，以及服務商是否允許瀏覽器直連（CORS）。',
      '可选': '選填',
      '去创建一个 token ↗': '去建立一個 token ↗',
      '兼容 OpenAI Chat Completions 接口': '相容 OpenAI Chat Completions 介面',
      'API 地址': 'API 位址',
      '模型': '模型',
      '测试连接': '測試連線',
      '常用：': '常用：',
      '打开项目时自动把 README 翻译成当前界面语言': '開啟專案時自動把 README 翻成目前介面語言',
      '每页条数': '每頁筆數',
      '主题': '主題',
      '深色': '深色',
      '浅色': '淺色',
      '跟随系统': '跟隨系統',
      '本地数据': '本機資料',
      '清空请求缓存': '清空請求快取',
      '清空收藏': '清空收藏',
      '保存设置': '儲存設定',
      '未填写时匿名访问：搜索 10 次/分钟、其余接口 60 次/小时。填入只读 token（无需任何 scope）后搜索提升至 30 次/分钟、接口 5000 次/小时。token 只保存在本机浏览器。':
        '未填寫時匿名存取：搜尋 10 次/分鐘、其餘介面 60 次/小時。填入唯讀 token（無需任何 scope）後搜尋提升至 30 次/分鐘、介面 5000 次/小時。token 只保存在本機瀏覽器。',
      'Key 只保存在本机浏览器，请求直接发往你填写的地址，不经过任何中间服务。开启 AI 搜索后，一句「想要一个能本地跑的中文大模型」就会被转成对应的检索条件。':
        'Key 只保存在本機瀏覽器，請求直接發往你填寫的位址，不經過任何中間服務。開啟 AI 搜尋後，一句「想要一個能本地跑的中文大模型」就會被轉成對應的檢索條件。',
      '欢迎回来': '歡迎回來',
      '登录 USE GITHUB，继续在开源的宇宙里找项目。': '登入 USE GITHUB，繼續在開源的宇宙裡找專案。',
      '账号': '帳號',
      '密码': '密碼',
      '记住登录': '記住登入',
      '显示密码': '顯示密碼',
      '隐藏密码': '隱藏密碼',
      '登录': '登入',
      '账号或密码不正确，请重试。': '帳號或密碼不正確，請重試。',
      '请输入账号和密码。': '請輸入帳號和密碼。',
      '本地演示登录': '本機示範登入',
      '账户与密码只保存在本机浏览器，不会上传。': '帳號與密碼只保存在本機瀏覽器，不會上傳。',
      '账户与密码只保存在本机浏览器，不会上传。内置账号：': '帳號與密碼只保存在本機瀏覽器，不會上傳。內建帳號：',
      '内置账号': '內建帳號',
      '退出登录': '登出',
      '当前登录': '目前登入',
      '账户': '帳號',
      '账户只保存在本机浏览器': '帳號只保存在本機瀏覽器',
      '暂无其他账户': '尚無其他帳號',
      '添加账户': '新增帳號',
      '新账号': '新帳號',
      '密码（至少 6 位）': '密碼（至少 6 位）',
      '显示名称（可选）': '顯示名稱（選填）',
      '账号至少 3 个字符。': '帳號至少 3 個字元。',
      '3-20 位字母 / 数字 / _ . -': '3-20 位字母 / 數字 / _ . -',
      '不填就用账号名': '不填就用帳號名',
      '逐段翻译，整篇都会翻完，代码块和链接保持原样；超长文档最多翻前 20000 字符':
        '逐段翻譯，整篇都會翻完，程式碼區塊和連結保持原樣；超長文件最多翻前 20000 字元。',
      '密码至少 6 个字符。': '密碼至少 6 個字元。',
      '输入账号': '輸入帳號',
      '输入密码': '輸入密碼',
      '账号至少 3 个字符，只能是字母、数字、下划线、点或连字符':
        '帳號需 3–20 個字元：字母、數字、底線、點或連字號',
      '密码至少 6 个字符': '密碼至少 6 個字元',
      '内置账号不可删除': '內建帳號不可刪除',
      '不能删除当前登录的账号': '不能刪除目前登入的帳號',
      '该账号已存在': '該帳號已存在',
      '该账号已存在。': '該帳號已存在。',
      '账户已添加': '帳號已新增',
      '已删除账户': '已刪除帳號',
      '不能删除当前登录的账号。': '不能刪除目前登入的帳號。',
      '内置账号不可删除。': '內建帳號不可刪除。',
      '已退出登录': '已登出',
      '删除': '刪除',
      '当前账号': '目前帳號',
      '点击任意处关闭': '點擊任意處關閉'
    }
  };

  /* 其余 7 种语言的词典由 assets/js/langs.js 提供，缺失条目回退英文 */
  var EXTRA = (typeof window !== 'undefined' && window.UG_I18N_DICT) || {};
  Object.keys(EXTRA).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    Object.keys(EXTRA[code]).forEach(function (key) {
      if (EXTRA[code][key]) DICT[code][key] = EXTRA[code][key];
    });
  });

  /* 生成词典之后再补少量随版本新增的条目 */
  var LATE = {
    en: {
      '用一句话描述你要找的项目，例如「能本地部署的中文大模型」': 'Describe what you need in one sentence, e.g. "a Chinese LLM I can run locally"'
    },
    'zh-TW': {
      '用一句话描述你要找的项目，例如「能本地部署的中文大模型」': '用一句話描述你要找的專案，例如「能本地部署的中文大模型」'
    },
    ja: {
      '用一句话描述你要找的项目，例如「能本地部署的中文大模型」': '探しているものを一文で説明してください。例：「ローカルで動かせる中国語の大規模モデル」',
      '前端与设计': 'フロントエンド'
    },
    ko: {
      '用一句话描述你要找的项目，例如「能本地部署的中文大模型」': '찾는 항목을 한 문장으로 설명하세요. 예: "로컬에서 실행 가능한 중국어 LLM"'
    },
    fr: {
      '用一句话描述你要找的项目，例如「能本地部署的中文大模型」': 'Décrivez votre besoin en une phrase, par ex. « un LLM chinois exécutable en local »',
      '开发者工具': 'Outils dev'
    },
    de: {
      '用一句话描述你要找的项目，例如「能本地部署的中文大模型」': 'Beschreiben Sie in einem Satz, was Sie suchen, z. B. „ein lokal lauffähiges chinesisches LLM“',
      '开发者工具': 'Entwicklertools'
    },
    es: {
      '用一句话描述你要找的项目，例如「能本地部署的中文大模型」': 'Describe lo que buscas en una frase, p. ej. «un LLM chino ejecutable en local»',
      '开发者工具': 'Herramientas dev'
    },
    ru: {
      '用一句话描述你要找的项目，例如「能本地部署的中文大模型」': 'Опишите, что вам нужно, одной фразой, например «китайская LLM для локального запуска»',
      '开发者工具': 'Инструменты'
    },
    pt: {
      '用一句话描述你要找的项目，例如「能本地部署的中文大模型」': 'Descreva o que você procura em uma frase, por exemplo "um LLM chinês executável localmente"',
      '开发者工具': 'Ferramentas dev'
    }
  };
  Object.keys(LATE).forEach(function (code) {
    Object.keys(LATE[code]).forEach(function (key) { DICT[code][key] = LATE[code][key]; });
  });

  // AI 翻译状态文案：目标语言跟随界面语言，不再写死“中文”
  var AI_LABELS = {
    en: {
      '配好 AI 接口后，打开项目会自动把 README 翻成当前界面语言': 'Once AI is configured, opening a project auto-translates its README into your interface language',
      '让 AI 把这份 README 翻成当前界面语言，代码和链接保持原样': 'Let AI translate this README into your interface language, keeping code and links unchanged',
      '正在看译文': 'Viewing translation',
      '（已按篇幅上限截断）': '(clipped to the length limit)'
    },
    'zh-TW': {
      '配好 AI 接口后，打开项目会自动把 README 翻成当前界面语言': '設定好 AI 介面後，打開專案會自動把 README 翻成目前介面語言',
      '让 AI 把这份 README 翻成当前界面语言，代码和链接保持原样': '讓 AI 把這份 README 翻成目前介面語言，程式碼與連結保持原樣',
      '正在看译文': '正在檢視譯文',
      '（已按篇幅上限截断）': '（已依篇幅上限截斷）'
    },
    ja: {
      '配好 AI 接口后，打开项目会自动把 README 翻成当前界面语言': 'AI を設定すると、プロジェクトを開いた際に README が現在の表示言語へ自動翻訳されます',
      '让 AI 把这份 README 翻成当前界面语言，代码和链接保持原样': 'この README を現在の表示言語へ AI で翻訳します。コードとリンクはそのまま',
      '正在看译文': '翻訳を表示中',
      '（已按篇幅上限截断）': '（長さ上限で切り詰め）'
    },
    ko: {
      '配好 AI 接口后，打开项目会自动把 README 翻成当前界面语言': 'AI를 설정하면 프로젝트를 열 때 README가 현재 인터페이스 언어로 자동 번역됩니다',
      '让 AI 把这份 README 翻成当前界面语言，代码和链接保持原样': 'AI가 이 README를 현재 인터페이스 언어로 번역합니다. 코드와 링크는 그대로 유지됩니다',
      '正在看译文': '번역 보기 중',
      '（已按篇幅上限截断）': '（분량 상한에 맞춰 잘림）'
    },
    fr: {
      '配好 AI 接口后，打开项目会自动把 README 翻成当前界面语言': 'Une fois l’IA configurée, l’ouverture d’un projet traduit automatiquement son README dans la langue de l’interface',
      '让 AI 把这份 README 翻成当前界面语言，代码和链接保持原样': 'Laissez l’IA traduire ce README dans la langue de l’interface, en conservant le code et les liens',
      '正在看译文': 'Traduction affichée',
      '（已按篇幅上限截断）': '(tronqué à la limite de longueur)'
    },
    de: {
      '配好 AI 接口后，打开项目会自动把 README 翻成当前界面语言': 'Nach der AI-Einrichtung wird die README beim Öffnen eines Projekts automatisch in die aktuelle Oberflächensprache übersetzt',
      '让 AI 把这份 README 翻成当前界面语言，代码和链接保持原样': 'Die AI übersetzt diese README in die aktuelle Oberflächensprache; Code und Links bleiben unverändert',
      '正在看译文': 'Übersetzung wird angezeigt',
      '（已按篇幅上限截断）': '(auf Längenlimit gekürzt)'
    },
    es: {
      '配好 AI 接口后，打开项目会自动把 README 翻成当前界面语言': 'Con la IA configurada, al abrir un proyecto su README se traduce automáticamente al idioma de la interfaz',
      '让 AI 把这份 README 翻成当前界面语言，代码和链接保持原样': 'Deja que la IA traduzca este README al idioma de la interfaz, manteniendo código y enlaces',
      '正在看译文': 'Viendo la traducción',
      '（已按篇幅上限截断）': '(recortado al límite de longitud)'
    },
    ru: {
      '配好 AI 接口后，打开项目会自动把 README 翻成当前界面语言': 'После настройки ИИ README проекта автоматически переводится на язык интерфейса',
      '让 AI 把这份 README 翻成当前界面语言，代码和链接保持原样': 'ИИ переведёт этот README на язык интерфейса, сохранив код и ссылки',
      '正在看译文': 'Просмотр перевода',
      '（已按篇幅上限截断）': '(обрезано по лимиту длины)'
    },
    pt: {
      '配好 AI 接口后，打开项目会自动把 README 翻成当前界面语言': 'Com a IA configurada, ao abrir um projeto o README é traduzido automaticamente para o idioma da interface',
      '让 AI 把这份 README 翻成当前界面语言，代码和链接保持原样': 'Deixe a IA traduzir este README para o idioma da interface, mantendo código e links',
      '正在看译文': 'Vendo a tradução',
      '（已按篇幅上限截断）': '(cortado no limite de tamanho)'
    }
  };
  Object.keys(AI_LABELS).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    Object.keys(AI_LABELS[code]).forEach(function (key) { DICT[code][key] = AI_LABELS[code][key]; });
  });

  /* 由 app.js 动态拼出来的界面标签、按钮、空状态与 AI 卡片文案 */
  var DYN = {
    en: {
      '这个仓库还没有填写描述 —— 点开看看它到底在做什么。': 'This repository has no description yet — open it to see what it actually does.',
      '这个仓库还没有填写描述': 'This repository has no description yet',
      '作者还没有写描述。': 'The author has not written a description.',
      '这个仓库没有 README 文件，或它是一个空仓库。': 'This repository has no README file, or it is empty.',
      'README 内容为空。': 'README is empty.',
      '这个仓库还没有发布 Release。': 'This repository has not published a Release yet.',
      '暂时没有可展示的贡献者数据。': 'No contributor data to show yet.',
      'AI 译文': 'AI translation',
      '重新翻译': 'Translate again',
      'AI 项目总结': 'AI project summary',
      '复制': 'Copy',
      '重新总结': 'Regenerate summary',
      '问 AI': 'Ask AI',
      '回答基于这个仓库的 README、语言、贡献者与 Releases': 'Answers are based on the README, languages, contributors and Releases of this repository',
      '想了解什么就直接问：怎么跑起来、能不能商用、某个功能怎么配、和同类项目的取舍……': 'Ask anything: how to run it, whether commercial use is allowed, how to configure a feature, how it compares with similar projects…',
      '怎么安装跑起来': 'How to install and run',
      '适合新手吗': 'Is it beginner-friendly?',
      '能商用吗': 'Can it be used commercially?',
      '核心功能有哪些': 'What are the core features?',
      'Enter 发送 · Shift + Enter 换行 · 回答只依据本项目资料': 'Enter to send · Shift + Enter for a newline · answers rely only on the materials of this project',
      '语言构成': 'Languages',
      '仓库信息': 'Repository info',
      '默认分支': 'Default branch',
      '创建于': 'Created',
      '最近推送': 'Last push',
      '仓库大小': 'Repository size',
      '仓库地址': 'Repository URL',
      '克隆': 'Clone',
      '参与贡献': 'Contribute',
      '本地缓存': 'Cached',
      '重新回答': 'Regenerate answer',
      '接着问：': 'Follow up:',
      '这些里哪个最适合新手？': 'Which one is best for beginners?',
      '还有更轻量的替代吗？': 'Is there a lighter alternative?',
      '它们主要差别在哪？': 'What are the main differences?',
      '哪个社区更活跃？': 'Which community is more active?',
      '有中文文档吗？': 'Is there documentation in Chinese?',
      '怎么最快跑起来？': 'How do I get it running fastest?',
      '适合放进简历吗？': 'Is it good for a résumé?',
      '有类似的开源项目吗？': 'Are there similar open-source projects?',
      '看源码从哪个文件开始？': 'Which file should I start reading?',
      'AI 理解': 'AI understanding',
      '重新理解': 'Re-interpret',
      'AI 精选前 5': 'AI picks top 5',
      '改用关键词': 'Use keywords',
      'AI 搜索已开启：用一句话描述你要找什么': 'AI search is on: describe what you are looking for in one sentence',
      '翻译': 'Translate',
      '取消': 'Cancel',
      '重试': 'Retry',
      '去配置': 'Configure',
      '继续翻译': 'Continue translating',
      '补翻失败段': 'Translate failed segments',
      '停止': 'Stop',
      '回答': 'Answer',
      '打开 AI 设置': 'Open AI settings',
      '先配置 AI 接口': 'Configure AI first',
      '先配置 AI 接口，才能翻译 README': 'Configure AI first to translate the README',
      '还没配 AI 接口，先去配置': 'AI is not configured yet — configure it first',
      '配好 AI 接口后，这页会把整个项目讲清楚': 'Once AI is configured, this page explains the whole project',
      'AI 正在翻译 README…': 'AI is translating the README…',
      '逐段翻译，翻好一段就显示一段': 'Segment-by-segment translation appears as it completes',
      '已取消翻译': 'Translation cancelled',
      '已取消翻译，已翻好的段保留': 'Translation cancelled; finished segments are kept',
      '译文已就绪': 'Translation ready',
      'AI 搜索': 'AI search',
      '这个网站怎么用': 'How do I use this site',
      '窗口内创建并快速获得关注的项目': 'Projects created recently and gaining traction fast',
      '全站星标数 50k+ 的顶级仓库': 'Top repositories with 50k+ stars',
      '最近查看过的': 'Recently viewed',
      '读取仓库信息失败': 'Failed to load repository info',
      '正在拉取': 'Fetching',
      '个仓库的真实数据…': 'repositories of live data…',
      'AI 正在挑最合适的项目…': 'AI is picking the best projects…',
      'AI 选出了': 'AI selected'
    },
    'zh-TW': {
      '这个仓库还没有填写描述 —— 点开看看它到底在做什么。': '這個倉庫還沒有填寫描述 —— 點開看看它到底在做什麼。',
      '这个仓库还没有填写描述': '這個倉庫還沒有填寫描述',
      '作者还没有写描述。': '作者還沒有寫描述。',
      '这个仓库没有 README 文件，或它是一个空仓库。': '這個倉庫沒有 README 檔案，或它是一個空倉庫。',
      'README 内容为空。': 'README 內容為空。',
      '这个仓库还没有发布 Release。': '這個倉庫還沒有發布 Release。',
      '暂时没有可展示的贡献者数据。': '暫時沒有可展示的貢獻者資料。',
      'AI 译文': 'AI 譯文',
      '重新翻译': '重新翻譯',
      'AI 项目总结': 'AI 專案總結',
      '复制': '複製',
      '重新总结': '重新總結',
      '问 AI': '問 AI',
      '回答基于这个仓库的 README、语言、贡献者与 Releases': '回答基於這個倉庫的 README、語言、貢獻者與 Releases',
      '想了解什么就直接问：怎么跑起来、能不能商用、某个功能怎么配、和同类项目的取舍……': '想了解什麼就直接問：怎麼跑起來、能不能商用、某個功能怎麼設定、和同類專案的取捨……',
      '怎么安装跑起来': '怎麼安裝跑起來',
      '适合新手吗': '適合新手嗎',
      '能商用吗': '能商用嗎',
      '核心功能有哪些': '核心功能有哪些',
      'Enter 发送 · Shift + Enter 换行 · 回答只依据本项目资料': 'Enter 傳送 · Shift + Enter 換行 · 回答只依據本專案資料',
      '语言构成': '語言構成',
      '仓库信息': '倉庫資訊',
      '默认分支': '預設分支',
      '创建于': '建立於',
      '最近推送': '最近推送',
      '仓库大小': '倉庫大小',
      '仓库地址': '倉庫位址',
      '克隆': '複製',
      '参与贡献': '參與貢獻',
      '本地缓存': '本地快取',
      '重新回答': '重新回答',
      '接着问：': '接著問：',
      '这些里哪个最适合新手？': '這些裡哪個最適合新手？',
      '还有更轻量的替代吗？': '還有更輕量的替代嗎？',
      '它们主要差别在哪？': '它們主要差別在哪？',
      '哪个社区更活跃？': '哪個社群更活躍？',
      '有中文文档吗？': '有中文文件嗎？',
      '怎么最快跑起来？': '怎麼最快跑起來？',
      '适合放进简历吗？': '適合放進履歷嗎？',
      '有类似的开源项目吗？': '有類似的開源專案嗎？',
      '看源码从哪个文件开始？': '看原始碼從哪個檔案開始？',
      'AI 理解': 'AI 理解',
      '重新理解': '重新理解',
      'AI 精选前 5': 'AI 精選前 5',
      '改用关键词': '改用關鍵詞',
      'AI 搜索已开启：用一句话描述你要找什么': 'AI 搜尋已開啟：用一句話描述你要找什麼',
      '翻译': '翻譯',
      '取消': '取消',
      '重试': '重試',
      '去配置': '去設定',
      '继续翻译': '繼續翻譯',
      '补翻失败段': '補翻失敗段',
      '停止': '停止',
      '回答': '回答',
      '打开 AI 设置': '開啟 AI 設定',
      '先配置 AI 接口': '先設定 AI 介面',
      '先配置 AI 接口，才能翻译 README': '先設定 AI 介面，才能翻譯 README',
      '还没配 AI 接口，先去配置': '還沒設定 AI 介面，先去設定',
      '配好 AI 接口后，这页会把整个项目讲清楚': '設定好 AI 介面後，這頁會把整個專案講清楚',
      'AI 正在翻译 README…': 'AI 正在翻譯 README…',
      '逐段翻译，翻好一段就显示一段': '逐段翻譯，翻好一段就顯示一段',
      '已取消翻译': '已取消翻譯',
      '已取消翻译，已翻好的段保留': '已取消翻譯，已翻好的段保留',
      '译文已就绪': '譯文已就緒',
      'AI 搜索': 'AI 搜尋',
      '这个网站怎么用': '這個網站怎麼用',
      '窗口内创建并快速获得关注的项目': '近期建立並快速獲得關注的專案',
      '全站星标数 50k+ 的顶级仓库': '全站星標數 50k+ 的頂級倉庫',
      '最近查看过的': '最近查看過的',
      '读取仓库信息失败': '讀取倉庫資訊失敗',
      '正在拉取': '正在拉取',
      '个仓库的真实数据…': '個倉庫的真實資料…',
      'AI 正在挑最合适的项目…': 'AI 正在挑最合適的專案…',
      'AI 选出了': 'AI 選出了'
    },
    ja: {
      '这个仓库还没有填写描述 —— 点开看看它到底在做什么。': 'このリポジトリにはまだ説明がありません — 開いて何をしているか見てみましょう。',
      '这个仓库还没有填写描述': 'このリポジトリにはまだ説明がありません',
      '作者还没有写描述。': '作者はまだ説明を書いていません。',
      '这个仓库没有 README 文件，或它是一个空仓库。': 'このリポジトリには README がないか、空のリポジトリです。',
      'README 内容为空。': 'README の内容が空です。',
      '这个仓库还没有发布 Release。': 'このリポジトリはまだ Release を公開していません。',
      '暂时没有可展示的贡献者数据。': '表示できるコントリビューター情報はまだありません。',
      'AI 译文': 'AI 翻訳',
      '重新翻译': '再翻訳',
      'AI 项目总结': 'AI プロジェクト概要',
      '复制': 'コピー',
      '重新总结': '要約をやり直す',
      '问 AI': 'AI に質問',
      '回答基于这个仓库的 README、语言、贡献者与 Releases': '回答はこのリポジトリの README、言語、コントリビューター、Releases に基づきます',
      '想了解什么就直接问：怎么跑起来、能不能商用、某个功能怎么配、和同类项目的取舍……': '何でも聞いてください：起動方法、商用利用の可否、機能の設定、類似プロジェクトとの違いなど……',
      '怎么安装跑起来': 'インストールと起動方法',
      '适合新手吗': '初心者向けですか',
      '能商用吗': '商用利用できますか',
      '核心功能有哪些': '主な機能は何ですか',
      'Enter 发送 · Shift + Enter 换行 · 回答只依据本项目资料': 'Enter で送信 · Shift + Enter で改行 · 回答はこのプロジェクトの資料のみに基づきます',
      '语言构成': '言語構成',
      '仓库信息': 'リポジトリ情報',
      '默认分支': 'デフォルトブランチ',
      '创建于': '作成日',
      '最近推送': '最終プッシュ',
      '仓库大小': 'リポジトリサイズ',
      '仓库地址': 'リポジトリ URL',
      '克隆': 'クローン',
      '参与贡献': 'コントリビュート',
      '本地缓存': 'キャッシュ',
      '重新回答': '回答をやり直す',
      '接着问：': '続けて質問：',
      '这些里哪个最适合新手？': 'この中で初心者に最も適したものは？',
      '还有更轻量的替代吗？': 'もっと軽量な代替はありますか？',
      '它们主要差别在哪？': '主な違いは何ですか？',
      '哪个社区更活跃？': 'どのコミュニティが活発ですか？',
      '有中文文档吗？': '中国語のドキュメントはありますか？',
      '怎么最快跑起来？': '最速で起動する方法は？',
      '适合放进简历吗？': '履歴書に書けますか？',
      '有类似的开源项目吗？': '似たオープンソースプロジェクトはありますか？',
      '看源码从哪个文件开始？': 'ソースコードはどのファイルから読むべき？',
      'AI 理解': 'AI の理解',
      '重新理解': '理解し直す',
      'AI 精选前 5': 'AI が上位 5 件を選出',
      '改用关键词': 'キーワードに切り替え',
      'AI 搜索已开启：用一句话描述你要找什么': 'AI 検索を有効にしました：欲しいものを一文で説明してください',
      '翻译': '翻訳',
      '取消': 'キャンセル',
      '重试': '再試行',
      '去配置': '設定へ',
      '继续翻译': '翻訳を続ける',
      '补翻失败段': '失敗した段落を補翻',
      '停止': '停止',
      '回答': '回答',
      '打开 AI 设置': 'AI 設定を開く',
      '先配置 AI 接口': '先に AI を設定',
      '先配置 AI 接口，才能翻译 README': 'README を翻訳するには先に AI を設定してください',
      '还没配 AI 接口，先去配置': 'AI が未設定です。先に設定してください',
      '配好 AI 接口后，这页会把整个项目讲清楚': 'AI を設定すると、このページがプロジェクト全体を説明します',
      'AI 正在翻译 README…': 'AI が README を翻訳中…',
      '逐段翻译，翻好一段就显示一段': '段落ごとに翻訳され、完成した順に表示されます',
      '已取消翻译': '翻訳をキャンセルしました',
      '已取消翻译，已翻好的段保留': '翻訳をキャンセルしました。完了した段落は保持されます',
      '译文已就绪': '翻訳の準備ができました',
      'AI 搜索': 'AI 検索',
      '这个网站怎么用': 'このサイトの使い方',
      '窗口内创建并快速获得关注的项目': '最近作成され、注目を集めているプロジェクト',
      '全站星标数 50k+ 的顶级仓库': 'スター 50k+ のトップリポジトリ',
      '最近查看过的': '最近見た',
      '读取仓库信息失败': 'リポジトリ情報の取得に失敗',
      '正在拉取': '取得中',
      '个仓库的真实数据…': '件のリポジトリの実データ…',
      'AI 正在挑最合适的项目…': 'AI が最適なプロジェクトを選んでいます…',
      'AI 选出了': 'AI が選出しました'
    },
    ko: {
      '这个仓库还没有填写描述 —— 点开看看它到底在做什么。': '이 저장소에는 아직 설명이 없습니다 — 열어서 무엇을 하는지 확인해 보세요.',
      '这个仓库还没有填写描述': '이 저장소에는 아직 설명이 없습니다',
      '作者还没有写描述。': '작성자가 아직 설명을 작성하지 않았습니다.',
      '这个仓库没有 README 文件，或它是一个空仓库。': '이 저장소에는 README가 없거나 빈 저장소입니다.',
      'README 内容为空。': 'README 내용이 비어 있습니다.',
      '这个仓库还没有发布 Release。': '이 저장소는 아직 Release를 게시하지 않았습니다.',
      '暂时没有可展示的贡献者数据。': '표시할 기여자 정보가 아직 없습니다.',
      'AI 译文': 'AI 번역',
      '重新翻译': '다시 번역',
      'AI 项目总结': 'AI 프로젝트 요약',
      '复制': '복사',
      '重新总结': '요약 다시 생성',
      '问 AI': 'AI에게 질문',
      '回答基于这个仓库的 README、语言、贡献者与 Releases': '답변은 이 저장소의 README, 언어, 기여자 및 Releases를 기반으로 합니다',
      '想了解什么就直接问：怎么跑起来、能不能商用、某个功能怎么配、和同类项目的取舍……': '무엇이든 물어보세요: 실행 방법, 상업적 사용 가능 여부, 기능 설정 방법, 유사 프로젝트와의 차이 등…',
      '怎么安装跑起来': '설치 및 실행 방법',
      '适合新手吗': '초보자에게 적합한가요?',
      '能商用吗': '상업적으로 사용할 수 있나요?',
      '核心功能有哪些': '핵심 기능은 무엇인가요?',
      'Enter 发送 · Shift + Enter 换行 · 回答只依据本项目资料': 'Enter 전송 · Shift + Enter 줄바꿈 · 답변은 이 프로젝트 자료만 근거로 합니다',
      '语言构成': '언어 구성',
      '仓库信息': '저장소 정보',
      '默认分支': '기본 브랜치',
      '创建于': '생성일',
      '最近推送': '최근 푸시',
      '仓库大小': '저장소 크기',
      '仓库地址': '저장소 주소',
      '克隆': '클론',
      '参与贡献': '기여하기',
      '本地缓存': '캐시됨',
      '重新回答': '답변 다시 생성',
      '接着问：': '이어서 질문:',
      '这些里哪个最适合新手？': '이 중 초보자에게 가장 적합한 것은?',
      '还有更轻量的替代吗？': '더 가벼운 대안이 있나요?',
      '它们主要差别在哪？': '주요 차이는 무엇인가요?',
      '哪个社区更活跃？': '어느 커뮤니티가 더 활발한가요?',
      '有中文文档吗？': '중국어 문서가 있나요?',
      '怎么最快跑起来？': '가장 빠르게 실행하려면?',
      '适合放进简历吗？': '이력서에 넣어도 되나요?',
      '有类似的开源项目吗？': '비슷한 오픈소스 프로젝트가 있나요?',
      '看源码从哪个文件开始？': '소스는 어느 파일부터 보면 되나요?',
      'AI 理解': 'AI 이해',
      '重新理解': '다시 이해',
      'AI 精选前 5': 'AI 상위 5개 선정',
      '改用关键词': '키워드로 전환',
      'AI 搜索已开启：用一句话描述你要找什么': 'AI 검색이 켜졌습니다: 찾는 것을 한 문장으로 설명하세요',
      '翻译': '번역',
      '取消': '취소',
      '重试': '재시도',
      '去配置': '설정하기',
      '继续翻译': '계속 번역',
      '补翻失败段': '실패 구간 보충 번역',
      '停止': '중지',
      '回答': '답변',
      '打开 AI 设置': 'AI 설정 열기',
      '先配置 AI 接口': '먼저 AI 설정',
      '先配置 AI 接口，才能翻译 README': 'README를 번역하려면 먼저 AI를 설정하세요',
      '还没配 AI 接口，先去配置': 'AI가 아직 설정되지 않았습니다. 먼저 설정하세요',
      '配好 AI 接口后，这页会把整个项目讲清楚': 'AI를 설정하면 이 페이지에서 프로젝트 전체를 설명합니다',
      'AI 正在翻译 README…': 'AI가 README를 번역 중…',
      '逐段翻译，翻好一段就显示一段': '구간별로 번역되어 완료되는 대로 표시됩니다',
      '已取消翻译': '번역 취소됨',
      '已取消翻译，已翻好的段保留': '번역 취소됨. 완료된 구간은 유지됩니다',
      '译文已就绪': '번역 준비 완료',
      'AI 搜索': 'AI 검색',
      '这个网站怎么用': '이 사이트 사용법',
      '窗口内创建并快速获得关注的项目': '최근 생성되어 빠르게 주목받는 프로젝트',
      '全站星标数 50k+ 的顶级仓库': '스타 50k+ 최상위 저장소',
      '最近查看过的': '최근 본',
      '读取仓库信息失败': '저장소 정보를 불러오지 못했습니다',
      '正在拉取': '불러오는 중',
      '个仓库的真实数据…': '개 저장소의 실제 데이터…',
      'AI 正在挑最合适的项目…': 'AI가 가장 적합한 프로젝트를 고르는 중…',
      'AI 选出了': 'AI가 선택했습니다'
    },
    fr: {
      '这个仓库还没有填写描述 —— 点开看看它到底在做什么。': 'Ce dépôt n’a pas encore de description — ouvrez-le pour voir ce qu’il fait réellement.',
      '这个仓库还没有填写描述': 'Ce dépôt n’a pas encore de description',
      '作者还没有写描述。': 'L’auteur n’a pas encore écrit de description.',
      '这个仓库没有 README 文件，或它是一个空仓库。': 'Ce dépôt n’a pas de fichier README, ou il est vide.',
      'README 内容为空。': 'Le README est vide.',
      '这个仓库还没有发布 Release。': 'Ce dépôt n’a pas encore publié de Release.',
      '暂时没有可展示的贡献者数据。': 'Aucune donnée de contributeur à afficher pour le moment.',
      'AI 译文': 'Traduction IA',
      '重新翻译': 'Retraduire',
      'AI 项目总结': 'Résumé IA du projet',
      '复制': 'Copier',
      '重新总结': 'Régénérer le résumé',
      '问 AI': 'Demander à l’IA',
      '回答基于这个仓库的 README、语言、贡献者与 Releases': 'Les réponses s’appuient sur le README, les langages, les contributeurs et les Releases de ce dépôt',
      '想了解什么就直接问：怎么跑起来、能不能商用、某个功能怎么配、和同类项目的取舍……': 'Posez votre question : comment le lancer, si l’usage commercial est autorisé, comment configurer une fonction, comment il se compare à des projets similaires…',
      '怎么安装跑起来': 'Comment l’installer et le lancer',
      '适合新手吗': 'Convient-il aux débutants ?',
      '能商用吗': 'Puis-je l’utiliser à des fins commerciales ?',
      '核心功能有哪些': 'Quelles sont les fonctionnalités principales ?',
      'Enter 发送 · Shift + Enter 换行 · 回答只依据本项目资料': 'Entrée pour envoyer · Maj+Entrée pour un saut de ligne · les réponses se fondent uniquement sur les documents de ce projet',
      '语言构成': 'Langages',
      '仓库信息': 'Informations du dépôt',
      '默认分支': 'Branche par défaut',
      '创建于': 'Créé le',
      '最近推送': 'Dernier push',
      '仓库大小': 'Taille du dépôt',
      '仓库地址': 'URL du dépôt',
      '克隆': 'Cloner',
      '参与贡献': 'Contribuer',
      '本地缓存': 'En cache',
      '重新回答': 'Régénérer la réponse',
      '接着问：': 'Suite :',
      '这些里哪个最适合新手？': 'Lequel convient le mieux aux débutants ?',
      '还有更轻量的替代吗？': 'Existe-t-il une alternative plus légère ?',
      '它们主要差别在哪？': 'Quelles sont les principales différences ?',
      '哪个社区更活跃？': 'Quelle communauté est la plus active ?',
      '有中文文档吗？': 'Existe-t-il une documentation en chinois ?',
      '怎么最快跑起来？': 'Comment le lancer le plus vite ?',
      '适合放进简历吗？': 'Est-ce adapté à un CV ?',
      '有类似的开源项目吗？': 'Existe-t-il des projets open source similaires ?',
      '看源码从哪个文件开始？': 'Par quel fichier commencer la lecture du code ?',
      'AI 理解': 'Compréhension IA',
      '重新理解': 'Réinterpréter',
      'AI 精选前 5': 'L’IA sélectionne les 5 meilleurs',
      '改用关键词': 'Utiliser des mots-clés',
      'AI 搜索已开启：用一句话描述你要找什么': 'Recherche IA activée : décrivez ce que vous cherchez en une phrase',
      '翻译': 'Traduire',
      '取消': 'Annuler',
      '重试': 'Réessayer',
      '去配置': 'Configurer',
      '继续翻译': 'Continuer la traduction',
      '补翻失败段': 'Compléter les segments échoués',
      '停止': 'Arrêter',
      '回答': 'Réponse',
      '打开 AI 设置': 'Ouvrir les réglages IA',
      '先配置 AI 接口': 'Configurez d’abord l’IA',
      '先配置 AI 接口，才能翻译 README': 'Configurez d’abord l’IA pour traduire le README',
      '还没配 AI 接口，先去配置': 'L’IA n’est pas encore configurée, configurez-la d’abord',
      '配好 AI 接口后，这页会把整个项目讲清楚': 'Une fois l’IA configurée, cette page explique tout le projet',
      'AI 正在翻译 README…': 'L’IA traduit le README…',
      '逐段翻译，翻好一段就显示一段': 'La traduction s’affiche segment par segment',
      '已取消翻译': 'Traduction annulée',
      '已取消翻译，已翻好的段保留': 'Traduction annulée ; les segments terminés sont conservés',
      '译文已就绪': 'Traduction prête',
      'AI 搜索': 'Recherche IA',
      '这个网站怎么用': 'Comment utiliser ce site',
      '窗口内创建并快速获得关注的项目': 'Projets récents qui gagnent vite en visibilité',
      '全站星标数 50k+ 的顶级仓库': 'Dépôts phares avec 50k+ étoiles',
      '最近查看过的': 'Consultés récemment',
      '读取仓库信息失败': 'Impossible de charger les informations du dépôt',
      '正在拉取': 'Chargement de',
      '个仓库的真实数据…': 'dépôts de données réelles…',
      'AI 正在挑最合适的项目…': 'L’IA choisit les projets les plus adaptés…',
      'AI 选出了': 'L’IA a sélectionné'
    },
    de: {
      '这个仓库还没有填写描述 —— 点开看看它到底在做什么。': 'Dieses Repository hat noch keine Beschreibung – öffnen Sie es, um zu sehen, was es wirklich macht.',
      '这个仓库还没有填写描述': 'Dieses Repository hat noch keine Beschreibung',
      '作者还没有写描述。': 'Der Autor hat noch keine Beschreibung verfasst.',
      '这个仓库没有 README 文件，或它是一个空仓库。': 'Dieses Repository hat keine README-Datei oder ist leer.',
      'README 内容为空。': 'Die README ist leer.',
      '这个仓库还没有发布 Release。': 'Dieses Repository hat noch kein Release veröffentlicht.',
      '暂时没有可展示的贡献者数据。': 'Noch keine Mitwirkenden-Daten verfügbar.',
      'AI 译文': 'KI-Übersetzung',
      '重新翻译': 'Neu übersetzen',
      'AI 项目总结': 'KI-Projektzusammenfassung',
      '复制': 'Kopieren',
      '重新总结': 'Zusammenfassung neu erstellen',
      '问 AI': 'KI fragen',
      '回答基于这个仓库的 README、语言、贡献者与 Releases': 'Die Antworten basieren auf README, Sprachen, Mitwirkenden und Releases dieses Repositories',
      '想了解什么就直接问：怎么跑起来、能不能商用、某个功能怎么配、和同类项目的取舍……': 'Frag einfach: wie man es startet, ob kommerzielle Nutzung erlaubt ist, wie man eine Funktion konfiguriert, wie es sich mit ähnlichen Projekten vergleicht…',
      '怎么安装跑起来': 'Installation und Start',
      '适合新手吗': 'Ist es für Anfänger geeignet?',
      '能商用吗': 'Darf es kommerziell genutzt werden?',
      '核心功能有哪些': 'Was sind die Kernfunktionen?',
      'Enter 发送 · Shift + Enter 换行 · 回答只依据本项目资料': 'Enter zum Senden · Umschalt+Enter für eine neue Zeile · Antworten nur auf Basis der Materialien dieses Projekts',
      '语言构成': 'Sprachen',
      '仓库信息': 'Repository-Info',
      '默认分支': 'Standardbranch',
      '创建于': 'Erstellt',
      '最近推送': 'Letzter Push',
      '仓库大小': 'Repository-Größe',
      '仓库地址': 'Repository-URL',
      '克隆': 'Klonen',
      '参与贡献': 'Mitwirken',
      '本地缓存': 'Zwischengespeichert',
      '重新回答': 'Antwort neu erstellen',
      '接着问：': 'Weiter fragen:',
      '这些里哪个最适合新手？': 'Welches ist am besten für Anfänger?',
      '还有更轻量的替代吗？': 'Gibt es eine leichtere Alternative?',
      '它们主要差别在哪？': 'Was sind die wichtigsten Unterschiede?',
      '哪个社区更活跃？': 'Welche Community ist aktiver?',
      '有中文文档吗？': 'Gibt es chinesische Dokumentation?',
      '怎么最快跑起来？': 'Wie starte ich es am schnellsten?',
      '适合放进简历吗？': 'Geeignet für den Lebenslauf?',
      '有类似的开源项目吗？': 'Gibt es ähnliche Open-Source-Projekte?',
      '看源码从哪个文件开始？': 'Mit welcher Datei sollte ich den Quellcode lesen?',
      'AI 理解': 'KI-Verständnis',
      '重新理解': 'Neu interpretieren',
      'AI 精选前 5': 'KI wählt die Top 5',
      '改用关键词': 'Keywords verwenden',
      'AI 搜索已开启：用一句话描述你要找什么': 'KI-Suche aktiviert: Beschreiben Sie in einem Satz, was Sie suchen',
      '翻译': 'Übersetzen',
      '取消': 'Abbrechen',
      '重试': 'Erneut versuchen',
      '去配置': 'Konfigurieren',
      '继续翻译': 'Weiter übersetzen',
      '补翻失败段': 'Fehlgeschlagene Abschnitte nachübersetzen',
      '停止': 'Stoppen',
      '回答': 'Antwort',
      '打开 AI 设置': 'KI-Einstellungen öffnen',
      '先配置 AI 接口': 'Zuerst KI konfigurieren',
      '先配置 AI 接口，才能翻译 README': 'Zuerst KI konfigurieren, um die README zu übersetzen',
      '还没配 AI 接口，先去配置': 'KI ist noch nicht konfiguriert – bitte zuerst einrichten',
      '配好 AI 接口后，这页会把整个项目讲清楚': 'Sobald die KI konfiguriert ist, erklärt diese Seite das gesamte Projekt',
      'AI 正在翻译 README…': 'Die KI übersetzt die README…',
      '逐段翻译，翻好一段就显示一段': 'Die Übersetzung erscheint Abschnitt für Abschnitt',
      '已取消翻译': 'Übersetzung abgebrochen',
      '已取消翻译，已翻好的段保留': 'Übersetzung abgebrochen; fertige Abschnitte bleiben erhalten',
      '译文已就绪': 'Übersetzung bereit',
      'AI 搜索': 'KI-Suche',
      '这个网站怎么用': 'So funktioniert diese Seite',
      '窗口内创建并快速获得关注的项目': 'Kürzlich erstellt und schnell beachtet',
      '全站星标数 50k+ 的顶级仓库': 'Top-Repositories mit 50k+ Sternen',
      '最近查看过的': 'Zuletzt angesehen',
      '读取仓库信息失败': 'Repository-Info konnte nicht geladen werden',
      '正在拉取': 'Lade',
      '个仓库的真实数据…': 'Repositories mit echten Daten…',
      'AI 正在挑最合适的项目…': 'Die KI wählt die passendsten Projekte…',
      'AI 选出了': 'Die KI hat ausgewählt'
    },
    es: {
      '这个仓库还没有填写描述 —— 点开看看它到底在做什么。': 'Este repositorio aún no tiene descripción — ábrelo para ver qué hace realmente.',
      '这个仓库还没有填写描述': 'Este repositorio aún no tiene descripción',
      '作者还没有写描述。': 'El autor aún no ha escrito una descripción.',
      '这个仓库没有 README 文件，或它是一个空仓库。': 'Este repositorio no tiene README o está vacío.',
      'README 内容为空。': 'El README está vacío.',
      '这个仓库还没有发布 Release。': 'Este repositorio aún no ha publicado ninguna Release.',
      '暂时没有可展示的贡献者数据。': 'Aún no hay datos de colaboradores para mostrar.',
      'AI 译文': 'Traducción de IA',
      '重新翻译': 'Volver a traducir',
      'AI 项目总结': 'Resumen de IA del proyecto',
      '复制': 'Copiar',
      '重新总结': 'Regenerar resumen',
      '问 AI': 'Preguntar a la IA',
      '回答基于这个仓库的 README、语言、贡献者与 Releases': 'Las respuestas se basan en el README, los lenguajes, los colaboradores y las Releases de este repositorio',
      '想了解什么就直接问：怎么跑起来、能不能商用、某个功能怎么配、和同类项目的取舍……': 'Pregunta lo que quieras: cómo ejecutarlo, si se permite uso comercial, cómo configurar una función o cómo se compara con proyectos similares…',
      '怎么安装跑起来': 'Cómo instalarlo y ejecutarlo',
      '适合新手吗': '¿Es apto para principiantes?',
      '能商用吗': '¿Se puede usar comercialmente?',
      '核心功能有哪些': '¿Cuáles son las funciones principales?',
      'Enter 发送 · Shift + Enter 换行 · 回答只依据本项目资料': 'Enter para enviar · Mayús+Enter para nueva línea · las respuestas se basan solo en los materiales de este proyecto',
      '语言构成': 'Lenguajes',
      '仓库信息': 'Información del repositorio',
      '默认分支': 'Rama predeterminada',
      '创建于': 'Creado',
      '最近推送': 'Último push',
      '仓库大小': 'Tamaño del repositorio',
      '仓库地址': 'URL del repositorio',
      '克隆': 'Clonar',
      '参与贡献': 'Contribuir',
      '本地缓存': 'En caché',
      '重新回答': 'Regenerar respuesta',
      '接着问：': 'Seguir preguntando:',
      '这些里哪个最适合新手？': '¿Cuál es el mejor para principiantes?',
      '还有更轻量的替代吗？': '¿Hay alguna alternativa más ligera?',
      '它们主要差别在哪？': '¿Cuáles son las principales diferencias?',
      '哪个社区更活跃？': '¿Qué comunidad es más activa?',
      '有中文文档吗？': '¿Hay documentación en chino?',
      '怎么最快跑起来？': '¿Cómo ejecutarlo lo más rápido?',
      '适合放进简历吗？': '¿Sirve para el currículum?',
      '有类似的开源项目吗？': '¿Hay proyectos de código abierto similares?',
      '看源码从哪个文件开始？': '¿Por qué archivo empiezo a leer el código?',
      'AI 理解': 'Comprensión de IA',
      '重新理解': 'Reinterpretar',
      'AI 精选前 5': 'La IA elige los 5 mejores',
      '改用关键词': 'Usar palabras clave',
      'AI 搜索已开启：用一句话描述你要找什么': 'Búsqueda IA activada: describe lo que buscas en una frase',
      '翻译': 'Traducir',
      '取消': 'Cancelar',
      '重试': 'Reintentar',
      '去配置': 'Configurar',
      '继续翻译': 'Continuar traduciendo',
      '补翻失败段': 'Traducir segmentos fallidos',
      '停止': 'Detener',
      '回答': 'Respuesta',
      '打开 AI 设置': 'Abrir ajustes de IA',
      '先配置 AI 接口': 'Configura primero la IA',
      '先配置 AI 接口，才能翻译 README': 'Configura primero la IA para traducir el README',
      '还没配 AI 接口，先去配置': 'La IA aún no está configurada; configúrala primero',
      '配好 AI 接口后，这页会把整个项目讲清楚': 'Con la IA configurada, esta página explica todo el proyecto',
      'AI 正在翻译 README…': 'La IA está traduciendo el README…',
      '逐段翻译，翻好一段就显示一段': 'La traducción aparece segmento a segmento',
      '已取消翻译': 'Traducción cancelada',
      '已取消翻译，已翻好的段保留': 'Traducción cancelada; se conservan los segmentos terminados',
      '译文已就绪': 'Traducción lista',
      'AI 搜索': 'Búsqueda IA',
      '这个网站怎么用': 'Cómo usar este sitio',
      '窗口内创建并快速获得关注的项目': 'Proyectos recientes que ganan visibilidad rápido',
      '全站星标数 50k+ 的顶级仓库': 'Repositorios destacados con 50k+ estrellas',
      '最近查看过的': 'Vistos recientemente',
      '读取仓库信息失败': 'No se pudo cargar la información del repositorio',
      '正在拉取': 'Cargando',
      '个仓库的真实数据…': 'repositorios de datos reales…',
      'AI 正在挑最合适的项目…': 'La IA está eligiendo los proyectos más adecuados…',
      'AI 选出了': 'La IA seleccionó'
    },
    ru: {
      '这个仓库还没有填写描述 —— 点开看看它到底在做什么。': 'У этого репозитория ещё нет описания — откройте его, чтобы понять, чем он занимается.',
      '这个仓库还没有填写描述': 'У этого репозитория ещё нет описания',
      '作者还没有写描述。': 'Автор ещё не написал описание.',
      '这个仓库没有 README 文件，或它是一个空仓库。': 'У этого репозитория нет README или он пуст.',
      'README 内容为空。': 'README пуст.',
      '这个仓库还没有发布 Release。': 'В этом репозитории ещё нет Release.',
      '暂时没有可展示的贡献者数据。': 'Данных об участниках пока нет.',
      'AI 译文': 'Перевод ИИ',
      '重新翻译': 'Перевести заново',
      'AI 项目总结': 'Сводка проекта от ИИ',
      '复制': 'Копировать',
      '重新总结': 'Обновить сводку',
      '问 AI': 'Спросить ИИ',
      '回答基于这个仓库的 README、语言、贡献者与 Releases': 'Ответы основаны на README, языках, участниках и Releases этого репозитория',
      '想了解什么就直接问：怎么跑起来、能不能商用、某个功能怎么配、和同类项目的取舍……': 'Спросите что угодно: как запустить, можно ли использовать коммерчески, как настроить функцию, чем он отличается от похожих проектов…',
      '怎么安装跑起来': 'Как установить и запустить',
      '适合新手吗': 'Подходит ли новичкам?',
      '能商用吗': 'Можно ли использовать коммерчески?',
      '核心功能有哪些': 'Какие основные функции?',
      'Enter 发送 · Shift + Enter 换行 · 回答只依据本项目资料': 'Enter — отправить · Shift + Enter — новая строка · ответы только по материалам этого проекта',
      '语言构成': 'Языки',
      '仓库信息': 'Информация о репозитории',
      '默认分支': 'Ветка по умолчанию',
      '创建于': 'Создан',
      '最近推送': 'Последний push',
      '仓库大小': 'Размер репозитория',
      '仓库地址': 'URL репозитория',
      '克隆': 'Клонировать',
      '参与贡献': 'Участвовать',
      '本地缓存': 'Из кеша',
      '重新回答': 'Обновить ответ',
      '接着问：': 'Спросить ещё:',
      '这些里哪个最适合新手？': 'Какой лучше всего подходит новичкам?',
      '还有更轻量的替代吗？': 'Есть ли более лёгкая альтернатива?',
      '它们主要差别在哪？': 'В чём основные различия?',
      '哪个社区更活跃？': 'Какое сообщество активнее?',
      '有中文文档吗？': 'Есть ли документация на китайском?',
      '怎么最快跑起来？': 'Как запустить быстрее всего?',
      '适合放进简历吗？': 'Подойдёт ли для резюме?',
      '有类似的开源项目吗？': 'Есть ли похожие open-source проекты?',
      '看源码从哪个文件开始？': 'С какого файла начать читать код?',
      'AI 理解': 'Понимание ИИ',
      '重新理解': 'Переосмыслить',
      'AI 精选前 5': 'ИИ выбирает топ-5',
      '改用关键词': 'Использовать ключевые слова',
      'AI 搜索已开启：用一句话描述你要找什么': 'Поиск ИИ включён: опишите, что ищете, одной фразой',
      '翻译': 'Перевести',
      '取消': 'Отмена',
      '重试': 'Повторить',
      '去配置': 'Настроить',
      '继续翻译': 'Продолжить перевод',
      '补翻失败段': 'Доперевести неудавшиеся абзацы',
      '停止': 'Остановить',
      '回答': 'Ответ',
      '打开 AI 设置': 'Открыть настройки ИИ',
      '先配置 AI 接口': 'Сначала настройте ИИ',
      '先配置 AI 接口，才能翻译 README': 'Сначала настройте ИИ, чтобы переводить README',
      '还没配 AI 接口，先去配置': 'ИИ ещё не настроен — сначала настройте',
      '配好 AI 接口后，这页会把整个项目讲清楚': 'После настройки ИИ эта страница объяснит весь проект',
      'AI 正在翻译 README…': 'ИИ переводит README…',
      '逐段翻译，翻好一段就显示一段': 'Перевод появляется по мере готовности абзацев',
      '已取消翻译': 'Перевод отменён',
      '已取消翻译，已翻好的段保留': 'Перевод отменён; готовые абзацы сохранены',
      '译文已就绪': 'Перевод готов',
      'AI 搜索': 'Поиск ИИ',
      '这个网站怎么用': 'Как пользоваться сайтом',
      '窗口内创建并快速获得关注的项目': 'Недавно созданные проекты, быстро набирающие внимание',
      '全站星标数 50k+ 的顶级仓库': 'Топ-репозитории с 50k+ звёзд',
      '最近查看过的': 'Недавно просмотренные',
      '读取仓库信息失败': 'Не удалось загрузить информацию о репозитории',
      '正在拉取': 'Загрузка',
      '个仓库的真实数据…': 'репозиториев с реальными данными…',
      'AI 正在挑最合适的项目…': 'ИИ выбирает самые подходящие проекты…',
      'AI 选出了': 'ИИ выбрал'
    },
    pt: {
      '这个仓库还没有填写描述 —— 点开看看它到底在做什么。': 'Este repositório ainda não tem descrição — abra-o para ver o que ele realmente faz.',
      '这个仓库还没有填写描述': 'Este repositório ainda não tem descrição',
      '作者还没有写描述。': 'O autor ainda não escreveu uma descrição.',
      '这个仓库没有 README 文件，或它是一个空仓库。': 'Este repositório não tem README ou está vazio.',
      'README 内容为空。': 'O README está vazio.',
      '这个仓库还没有发布 Release。': 'Este repositório ainda não publicou nenhuma Release.',
      '暂时没有可展示的贡献者数据。': 'Ainda não há dados de colaboradores para mostrar.',
      'AI 译文': 'Tradução por IA',
      '重新翻译': 'Traduzir novamente',
      'AI 项目总结': 'Resumo do projeto por IA',
      '复制': 'Copiar',
      '重新总结': 'Gerar resumo novamente',
      '问 AI': 'Perguntar à IA',
      '回答基于这个仓库的 README、语言、贡献者与 Releases': 'As respostas se baseiam no README, nos idiomas, nos colaboradores e nas Releases deste repositório',
      '想了解什么就直接问：怎么跑起来、能不能商用、某个功能怎么配、和同类项目的取舍……': 'Pergunte o que quiser: como executar, se pode ser usado comercialmente, como configurar uma função, como se compara a projetos semelhantes…',
      '怎么安装跑起来': 'Como instalar e executar',
      '适合新手吗': 'É adequado para iniciantes?',
      '能商用吗': 'Pode ser usado comercialmente?',
      '核心功能有哪些': 'Quais são os recursos principais?',
      'Enter 发送 · Shift + Enter 换行 · 回答只依据本项目资料': 'Enter para enviar · Shift + Enter para nova linha · as respostas usam apenas os materiais deste projeto',
      '语言构成': 'Linguagens',
      '仓库信息': 'Informações do repositório',
      '默认分支': 'Branch padrão',
      '创建于': 'Criado em',
      '最近推送': 'Último push',
      '仓库大小': 'Tamanho do repositório',
      '仓库地址': 'URL do repositório',
      '克隆': 'Clonar',
      '参与贡献': 'Contribuir',
      '本地缓存': 'Em cache',
      '重新回答': 'Gerar resposta novamente',
      '接着问：': 'Continuar perguntando:',
      '这些里哪个最适合新手？': 'Qual é o melhor para iniciantes?',
      '还有更轻量的替代吗？': 'Existe uma alternativa mais leve?',
      '它们主要差别在哪？': 'Quais são as principais diferenças?',
      '哪个社区更活跃？': 'Qual comunidade é mais ativa?',
      '有中文文档吗？': 'Há documentação em chinês?',
      '怎么最快跑起来？': 'Como executar o mais rápido possível?',
      '适合放进简历吗？': 'Serve para o currículo?',
      '有类似的开源项目吗？': 'Existem projetos de código aberto semelhantes?',
      '看源码从哪个文件开始？': 'Por qual arquivo começo a ler o código?',
      'AI 理解': 'Entendimento da IA',
      '重新理解': 'Reinterpretar',
      'AI 精选前 5': 'A IA escolhe os 5 melhores',
      '改用关键词': 'Usar palavras-chave',
      'AI 搜索已开启：用一句话描述你要找什么': 'Busca por IA ativada: descreva o que procura em uma frase',
      '翻译': 'Traduzir',
      '取消': 'Cancelar',
      '重试': 'Tentar novamente',
      '去配置': 'Configurar',
      '继续翻译': 'Continuar traduzindo',
      '补翻失败段': 'Traduzir trechos com falha',
      '停止': 'Parar',
      '回答': 'Resposta',
      '打开 AI 设置': 'Abrir configurações de IA',
      '先配置 AI 接口': 'Configure a IA primeiro',
      '先配置 AI 接口，才能翻译 README': 'Configure a IA primeiro para traduzir o README',
      '还没配 AI 接口，先去配置': 'A IA ainda não está configurada; configure-a primeiro',
      '配好 AI 接口后，这页会把整个项目讲清楚': 'Com a IA configurada, esta página explica o projeto inteiro',
      'AI 正在翻译 README…': 'A IA está traduzindo o README…',
      '逐段翻译，翻好一段就显示一段': 'A tradução aparece trecho a trecho',
      '已取消翻译': 'Tradução cancelada',
      '已取消翻译，已翻好的段保留': 'Tradução cancelada; os trechos concluídos são mantidos',
      '译文已就绪': 'Tradução pronta',
      'AI 搜索': 'Busca por IA',
      '这个网站怎么用': 'Como usar este site',
      '窗口内创建并快速获得关注的项目': 'Projetos recentes que ganham destaque rápido',
      '全站星标数 50k+ 的顶级仓库': 'Repositórios de destaque com 50k+ estrelas',
      '最近查看过的': 'Vistos recentemente',
      '读取仓库信息失败': 'Falha ao carregar as informações do repositório',
      '正在拉取': 'Carregando',
      '个仓库的真实数据…': 'repositórios de dados reais…',
      'AI 正在挑最合适的项目…': 'A IA está escolhendo os projetos mais adequados…',
      'AI 选出了': 'A IA selecionou'
    }
  };
  Object.keys(DYN).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    Object.keys(DYN[code]).forEach(function (key) { DICT[code][key] = DYN[code][key]; });
  });

  /* 聊天顶部上下文由多个文本节点拼成，分开翻译 */
  var CTX = {
    en: { '上次看的是': 'Last viewed', '当前上下文：': 'Current context:', '· 可以接着问它': '· ask a follow-up' },
    'zh-TW': { '上次看的是': '上次看的是', '当前上下文：': '目前上下文：', '· 可以接着问它': '· 可以接著問它' },
    ja: { '上次看的是': '前回見たのは', '当前上下文：': '現在のコンテキスト：', '· 可以接着问它': '· 続けて質問できます' },
    ko: { '上次看的是': '마지막으로 본 것', '当前上下文：': '현재 컨텍스트:', '· 可以接着问它': '· 이어서 질문할 수 있습니다' },
    fr: { '上次看的是': 'Dernière consultation :', '当前上下文：': 'Contexte actuel :', '· 可以接着问它': '· posez une question de suivi' },
    de: { '上次看的是': 'Zuletzt angesehen:', '当前上下文：': 'Aktueller Kontext:', '· 可以接着问它': '· stelle eine Folgefrage' },
    es: { '上次看的是': 'Última visita:', '当前上下文：': 'Contexto actual:', '· 可以接着问它': '· sigue preguntando' },
    ru: { '上次看的是': 'Последний просмотр:', '当前上下文：': 'Текущий контекст:', '· 可以接着问它': '· можно задать следующий вопрос' },
    pt: { '上次看的是': 'Última visualização:', '当前上下文：': 'Contexto atual:', '· 可以接着问它': '· faça uma pergunta de acompanhamento' }
  };
  Object.keys(CTX).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    Object.keys(CTX[code]).forEach(function (key) { DICT[code][key] = CTX[code][key]; });
  });

  /* 空状态与聊天历史提示 */
  var EMPTY = {
    en: {
      '收藏夹还是空的': 'Favorites are empty',
      '还没有浏览记录': 'No browsing history yet',
      '还没有配置 AI 接口，先填 API 地址和 Key。': 'AI is not configured yet. Enter the API URL and Key first.',
      '没找到：': 'Not found:',
      '（名字可能写错了）': '(the name may be misspelled)',
      '还没有历史对话。': 'No chat history yet.',
      '聊完离开这一页，当前对话会自动存到这里。': 'When you leave this page after chatting, the current conversation is saved here automatically.',
      '还没有结果可以精选': 'No results to rank yet',
      '还没有对话': 'No conversation yet',
      '还没有对话可导出': 'No conversation to export'
    },
    'zh-TW': {
      '收藏夹还是空的': '收藏夾還是空的',
      '还没有浏览记录': '還沒有瀏覽記錄',
      '还没有配置 AI 接口，先填 API 地址和 Key。': '還沒有設定 AI 介面，先填 API 位址和 Key。',
      '没找到：': '沒找到：',
      '（名字可能写错了）': '（名字可能寫錯了）',
      '还没有历史对话。': '還沒有歷史對話。',
      '聊完离开这一页，当前对话会自动存到这里。': '聊完離開這一頁，目前對話會自動存到這裡。',
      '还没有结果可以精选': '還沒有結果可以精選',
      '还没有对话': '還沒有對話',
      '还没有对话可导出': '還沒有對話可匯出'
    },
    ja: {
      '收藏夹还是空的': 'お気に入りは空です',
      '还没有浏览记录': '閲覧履歴はまだありません',
      '还没有配置 AI 接口，先填 API 地址和 Key。': 'AI がまだ設定されていません。先に API アドレスと Key を入力してください。',
      '没找到：': '見つかりません：',
      '（名字可能写错了）': '（名前の綴りが違う可能性があります）',
      '还没有历史对话。': '会話履歴はまだありません。',
      '聊完离开这一页，当前对话会自动存到这里。': 'このページを離れると、現在の会話は自動的にここへ保存されます。',
      '还没有结果可以精选': '選別できる結果がまだありません',
      '还没有对话': '会話はまだありません',
      '还没有对话可导出': 'エクスポートする会話がありません'
    },
    ko: {
      '收藏夹还是空的': '즐겨찾기가 비어 있습니다',
      '还没有浏览记录': '아직 열람 기록이 없습니다',
      '还没有配置 AI 接口，先填 API 地址和 Key。': 'AI가 아직 설정되지 않았습니다. 먼저 API 주소와 Key를 입력하세요.',
      '没找到：': '찾지 못함:',
      '（名字可能写错了）': '(이름 철자가 틀렸을 수 있습니다)',
      '还没有历史对话。': '아직 대화 기록이 없습니다.',
      '聊完离开这一页，当前对话会自动存到这里。': '이 페이지를 떠나면 현재 대화가 여기에 자동으로 저장됩니다.',
      '还没有结果可以精选': '아직 선정할 결과가 없습니다',
      '还没有对话': '아직 대화가 없습니다',
      '还没有对话可导出': '내보낼 대화가 없습니다'
    },
    fr: {
      '收藏夹还是空的': 'Les favoris sont vides',
      '还没有浏览记录': 'Aucun historique de navigation pour le moment',
      '还没有配置 AI 接口，先填 API 地址和 Key。': 'L’IA n’est pas encore configurée. Renseignez d’abord l’URL de l’API et la Key.',
      '没找到：': 'Introuvable :',
      '（名字可能写错了）': '(le nom est peut-être mal orthographié)',
      '还没有历史对话。': 'Aucun historique de conversation pour le moment.',
      '聊完离开这一页，当前对话会自动存到这里。': 'En quittant cette page après avoir discuté, la conversation actuelle est enregistrée ici automatiquement.',
      '还没有结果可以精选': 'Aucun résultat à sélectionner pour le moment',
      '还没有对话': 'Aucune conversation pour le moment',
      '还没有对话可导出': 'Aucune conversation à exporter'
    },
    de: {
      '收藏夹还是空的': 'Die Favoriten sind leer',
      '还没有浏览记录': 'Noch kein Verlauf vorhanden',
      '还没有配置 AI 接口，先填 API 地址和 Key。': 'Die KI ist noch nicht konfiguriert. Trage zuerst API-URL und Key ein.',
      '没找到：': 'Nicht gefunden:',
      '（名字可能写错了）': '(der Name ist möglicherweise falsch geschrieben)',
      '还没有历史对话。': 'Noch kein Gesprächsverlauf vorhanden.',
      '聊完离开这一页，当前对话会自动存到这里。': 'Beim Verlassen dieser Seite wird das aktuelle Gespräch automatisch hier gespeichert.',
      '还没有结果可以精选': 'Noch keine Ergebnisse zum Auswählen',
      '还没有对话': 'Noch kein Gespräch',
      '还没有对话可导出': 'Kein Gespräch zum Exportieren'
    },
    es: {
      '收藏夹还是空的': 'Los favoritos están vacíos',
      '还没有浏览记录': 'Aún no hay historial de navegación',
      '还没有配置 AI 接口，先填 API 地址和 Key。': 'La IA aún no está configurada. Introduce primero la URL de la API y la Key.',
      '没找到：': 'No encontrado:',
      '（名字可能写错了）': '(el nombre puede estar mal escrito)',
      '还没有历史对话。': 'Aún no hay historial de conversaciones.',
      '聊完离开这一页，当前对话会自动存到这里。': 'Al salir de esta página tras chatear, la conversación actual se guarda aquí automáticamente.',
      '还没有结果可以精选': 'Aún no hay resultados para seleccionar',
      '还没有对话': 'Aún no hay conversación',
      '还没有对话可导出': 'No hay conversación para exportar'
    },
    ru: {
      '收藏夹还是空的': 'Избранное пусто',
      '还没有浏览记录': 'Истории просмотров пока нет',
      '还没有配置 AI 接口，先填 API 地址和 Key。': 'ИИ ещё не настроен. Сначала укажите URL API и Key.',
      '没找到：': 'Не найдено:',
      '（名字可能写错了）': '(возможно, имя написано с ошибкой)',
      '还没有历史对话。': 'Истории диалогов пока нет.',
      '聊完离开这一页，当前对话会自动存到这里。': 'При уходе со страницы текущий диалог автоматически сохраняется здесь.',
      '还没有结果可以精选': 'Пока нет результатов для отбора',
      '还没有对话': 'Диалога пока нет',
      '还没有对话可导出': 'Нет диалога для экспорта'
    },
    pt: {
      '收藏夹还是空的': 'Os favoritos estão vazios',
      '还没有浏览记录': 'Ainda não há histórico de navegação',
      '还没有配置 AI 接口，先填 API 地址和 Key。': 'A IA ainda não está configurada. Preencha primeiro a URL da API e a Key.',
      '没找到：': 'Não encontrado:',
      '（名字可能写错了）': '(o nome pode estar escrito errado)',
      '还没有历史对话。': 'Ainda não há histórico de conversas.',
      '聊完离开这一页，当前对话会自动存到这里。': 'Ao sair desta página após conversar, a conversa atual é salva aqui automaticamente.',
      '还没有结果可以精选': 'Ainda não há resultados para selecionar',
      '还没有对话': 'Ainda não há conversa',
      '还没有对话可导出': 'Nenhuma conversa para exportar'
    }
  };
  Object.keys(EMPTY).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    Object.keys(EMPTY[code]).forEach(function (key) { DICT[code][key] = EMPTY[code][key]; });
  });

  /* 高频 toast 与复制提示 */
  var TOASTS = {
    en: {
      '已加入收藏': 'Added to favorites',
      '已移出收藏': 'Removed from favorites',
      '已复制': ' copied',
      '已复制到剪贴板': 'Copied to clipboard',
      '复制失败': 'Copy failed',
      'AI 搜索已关闭，回到关键词模式': 'AI search is off; back to keyword mode',
      '已切到历史对话': 'Switched to the saved conversation',
      '这段对话已删除': 'This conversation has been deleted',
      '历史是空的': 'History is empty',
      '历史对话已全部清空': 'All chat history cleared',
      '当前对话已清空': 'Current conversation cleared',
      '对话已导出为 Markdown': 'Conversation exported as Markdown',
      '先配好 AI 接口，Chat Agent 才能开口': 'Configure AI first so the Chat Agent can respond',
      '先配置 AI 接口': 'Configure AI first',
      '先配置 AI 接口和 Key，再让 AI 帮你找项目': 'Configure the AI API and Key first, then let AI find projects for you'
    },
    'zh-TW': {
      '已加入收藏': '已加入收藏',
      '已移出收藏': '已移出收藏',
      '已复制': '已複製',
      '已复制到剪贴板': '已複製到剪貼簿',
      '复制失败': '複製失敗',
      'AI 搜索已关闭，回到关键词模式': 'AI 搜尋已關閉，回到關鍵詞模式',
      '已切到历史对话': '已切到歷史對話',
      '这段对话已删除': '這段對話已刪除',
      '历史是空的': '歷史是空的',
      '历史对话已全部清空': '歷史對話已全部清空',
      '当前对话已清空': '目前對話已清空',
      '对话已导出为 Markdown': '對話已匯出為 Markdown',
      '先配好 AI 接口，Chat Agent 才能开口': '先設定好 AI 介面，Chat Agent 才能開口',
      '先配置 AI 接口': '先設定 AI 介面',
      '先配置 AI 接口和 Key，再让 AI 帮你找项目': '先設定 AI 介面和 Key，再讓 AI 幫你找專案'
    },
    ja: {
      '已加入收藏': 'お気に入りに追加しました',
      '已移出收藏': 'お気に入りから削除しました',
      '已复制': 'をコピーしました',
      '已复制到剪贴板': 'クリップボードにコピーしました',
      '复制失败': 'コピーに失敗しました',
      'AI 搜索已关闭，回到关键词模式': 'AI 検索をオフにし、キーワードモードに戻りました',
      '已切到历史对话': '保存済みの会話に切り替えました',
      '这段对话已删除': 'この会話を削除しました',
      '历史是空的': '履歴は空です',
      '历史对话已全部清空': '会話履歴をすべて消去しました',
      '当前对话已清空': '現在の会話を消去しました',
      '对话已导出为 Markdown': '会話を Markdown としてエクスポートしました',
      '先配好 AI 接口，Chat Agent 才能开口': 'Chat Agent が応答できるように、先に AI を設定してください',
      '先配置 AI 接口': '先に AI を設定',
      '先配置 AI 接口和 Key，再让 AI 帮你找项目': '先に AI の API と Key を設定すると、AI がプロジェクトを探してくれます'
    },
    ko: {
      '已加入收藏': '즐겨찾기에 추가했습니다',
      '已移出收藏': '즐겨찾기에서 제거했습니다',
      '已复制': '을 복사했습니다',
      '已复制到剪贴板': '클립보드에 복사했습니다',
      '复制失败': '복사 실패',
      'AI 搜索已关闭，回到关键词模式': 'AI 검색을 끄고 키워드 모드로 돌아갔습니다',
      '已切到历史对话': '저장된 대화로 전환했습니다',
      '这段对话已删除': '이 대화를 삭제했습니다',
      '历史是空的': '기록이 비어 있습니다',
      '历史对话已全部清空': '대화 기록을 모두 지웠습니다',
      '当前对话已清空': '현재 대화를 지웠습니다',
      '对话已导出为 Markdown': '대화를 Markdown으로 내보냈습니다',
      '先配好 AI 接口，Chat Agent 才能开口': 'Chat Agent가 답하려면 먼저 AI를 설정하세요',
      '先配置 AI 接口': '먼저 AI 설정',
      '先配置 AI 接口和 Key，再让 AI 帮你找项目': '먼저 AI API와 Key를 설정하면 AI가 프로젝트를 찾아줍니다'
    },
    fr: {
      '已加入收藏': 'Ajouté aux favoris',
      '已移出收藏': 'Retiré des favoris',
      '已复制': ' copié',
      '已复制到剪贴板': 'Copié dans le presse-papiers',
      '复制失败': 'Échec de la copie',
      'AI 搜索已关闭，回到关键词模式': 'Recherche IA désactivée, retour au mode mots-clés',
      '已切到历史对话': 'Passage à la conversation enregistrée',
      '这段对话已删除': 'Cette conversation a été supprimée',
      '历史是空的': 'L’historique est vide',
      '历史对话已全部清空': 'Tout l’historique des conversations a été effacé',
      '当前对话已清空': 'Conversation actuelle effacée',
      '对话已导出为 Markdown': 'Conversation exportée en Markdown',
      '先配好 AI 接口，Chat Agent 才能开口': 'Configurez d’abord l’IA pour que le Chat Agent puisse répondre',
      '先配置 AI 接口': 'Configurez d’abord l’IA',
      '先配置 AI 接口和 Key，再让 AI 帮你找项目': 'Configurez d’abord l’API et la Key de l’IA, puis laissez l’IA trouver des projets'
    },
    de: {
      '已加入收藏': 'Zu Favoriten hinzugefügt',
      '已移出收藏': 'Aus Favoriten entfernt',
      '已复制': ' kopiert',
      '已复制到剪贴板': 'In die Zwischenablage kopiert',
      '复制失败': 'Kopieren fehlgeschlagen',
      'AI 搜索已关闭，回到关键词模式': 'KI-Suche aus, zurück zum Keyword-Modus',
      '已切到历史对话': 'Zur gespeicherten Unterhaltung gewechselt',
      '这段对话已删除': 'Diese Unterhaltung wurde gelöscht',
      '历史是空的': 'Der Verlauf ist leer',
      '历史对话已全部清空': 'Alle Unterhaltungen gelöscht',
      '当前对话已清空': 'Aktuelle Unterhaltung gelöscht',
      '对话已导出为 Markdown': 'Unterhaltung als Markdown exportiert',
      '先配好 AI 接口，Chat Agent 才能开口': 'Zuerst KI konfigurieren, damit der Chat Agent antworten kann',
      '先配置 AI 接口': 'Zuerst KI konfigurieren',
      '先配置 AI 接口和 Key，再让 AI 帮你找项目': 'Zuerst KI-API und Key konfigurieren, dann findet die KI Projekte für dich'
    },
    es: {
      '已加入收藏': 'Añadido a favoritos',
      '已移出收藏': 'Eliminado de favoritos',
      '已复制': ' copiado',
      '已复制到剪贴板': 'Copiado al portapapeles',
      '复制失败': 'Error al copiar',
      'AI 搜索已关闭，回到关键词模式': 'Búsqueda IA desactivada; vuelta al modo de palabras clave',
      '已切到历史对话': 'Cambiado a la conversación guardada',
      '这段对话已删除': 'Esta conversación se ha eliminado',
      '历史是空的': 'El historial está vacío',
      '历史对话已全部清空': 'Se ha borrado todo el historial de conversaciones',
      '当前对话已清空': 'Conversación actual borrada',
      '对话已导出为 Markdown': 'Conversación exportada como Markdown',
      '先配好 AI 接口，Chat Agent 才能开口': 'Configura primero la IA para que el Chat Agent pueda responder',
      '先配置 AI 接口': 'Configura primero la IA',
      '先配置 AI 接口和 Key，再让 AI 帮你找项目': 'Configura primero la API y la Key de la IA, luego deja que la IA busque proyectos'
    },
    ru: {
      '已加入收藏': 'Добавлено в избранное',
      '已移出收藏': 'Удалено из избранного',
      '已复制': ' скопировано',
      '已复制到剪贴板': 'Скопировано в буфер обмена',
      '复制失败': 'Не удалось скопировать',
      'AI 搜索已关闭，回到关键词模式': 'Поиск ИИ выключен, возврат к режиму ключевых слов',
      '已切到历史对话': 'Переключено на сохранённый диалог',
      '这段对话已删除': 'Этот диалог удалён',
      '历史是空的': 'История пуста',
      '历史对话已全部清空': 'Вся история диалогов очищена',
      '当前对话已清空': 'Текущий диалог очищен',
      '对话已导出为 Markdown': 'Диалог экспортирован в Markdown',
      '先配好 AI 接口，Chat Agent 才能开口': 'Сначала настройте ИИ, чтобы Chat Agent мог отвечать',
      '先配置 AI 接口': 'Сначала настройте ИИ',
      '先配置 AI 接口和 Key，再让 AI 帮你找项目': 'Сначала настройте API и Key ИИ, затем позвольте ИИ найти проекты'
    },
    pt: {
      '已加入收藏': 'Adicionado aos favoritos',
      '已移出收藏': 'Removido dos favoritos',
      '已复制': ' copiado',
      '已复制到剪贴板': 'Copiado para a área de transferência',
      '复制失败': 'Falha ao copiar',
      'AI 搜索已关闭，回到关键词模式': 'Busca por IA desativada; de volta ao modo de palavras-chave',
      '已切到历史对话': 'Alternado para a conversa salva',
      '这段对话已删除': 'Esta conversa foi excluída',
      '历史是空的': 'O histórico está vazio',
      '历史对话已全部清空': 'Todo o histórico de conversas foi apagado',
      '当前对话已清空': 'Conversa atual apagada',
      '对话已导出为 Markdown': 'Conversa exportada como Markdown',
      '先配好 AI 接口，Chat Agent 才能开口': 'Configure a IA primeiro para o Chat Agent poder responder',
      '先配置 AI 接口': 'Configure a IA primeiro',
      '先配置 AI 接口和 Key，再让 AI 帮你找项目': 'Configure primeiro a API e a Key da IA, depois deixe a IA encontrar projetos'
    }
  };
  Object.keys(TOASTS).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    Object.keys(TOASTS[code]).forEach(function (key) { DICT[code][key] = TOASTS[code][key]; });
  });

  var TOAST2 = {
    en: {
      '这句话刚搜过，直接复用上次的理解结果': 'This query was just searched; reusing the previous interpretation',
      '先填写 API Key': 'Enter an API Key first',
      '已开启 AI 搜索，先填好接口地址和 Key': 'AI search enabled; fill in the API URL and Key first',
      '原条件没有结果，已自动放宽关键词与星标': 'The original query returned nothing; keywords and stars were relaxed automatically',
      '连接成功': 'Connection successful'
    },
    'zh-TW': {
      '这句话刚搜过，直接复用上次的理解结果': '這句話剛搜過，直接沿用上次的理解結果',
      '先填写 API Key': '先填寫 API Key',
      '已开启 AI 搜索，先填好接口地址和 Key': '已開啟 AI 搜尋，先填好介面位址和 Key',
      '原条件没有结果，已自动放宽关键词与星标': '原條件沒有結果，已自動放寬關鍵詞與星標',
      '连接成功': '連線成功'
    },
    ja: {
      '这句话刚搜过，直接复用上次的理解结果': 'この文は先ほど検索したので、前回の理解結果を再利用します',
      '先填写 API Key': '先に API Key を入力してください',
      '已开启 AI 搜索，先填好接口地址和 Key': 'AI 検索を有効にしました。先に API アドレスと Key を入力してください',
      '原条件没有结果，已自动放宽关键词与星标': '元の条件では結果がなかったため、キーワードとスター条件を自動的に緩めました',
      '连接成功': '接続成功'
    },
    ko: {
      '这句话刚搜过，直接复用上次的理解结果': '방금 검색한 문장이라 이전 이해 결과를 재사용합니다',
      '先填写 API Key': '먼저 API Key를 입력하세요',
      '已开启 AI 搜索，先填好接口地址和 Key': 'AI 검색이 켜졌습니다. 먼저 API 주소와 Key를 입력하세요',
      '原条件没有结果，已自动放宽关键词与星标': '원래 조건으로 결과가 없어 키워드와 스타 조건을 자동으로 완화했습니다',
      '连接成功': '연결 성공'
    },
    fr: {
      '这句话刚搜过，直接复用上次的理解结果': 'Cette requête vient d’être recherchée ; réutilisation de l’interprétation précédente',
      '先填写 API Key': 'Saisissez d’abord une API Key',
      '已开启 AI 搜索，先填好接口地址和 Key': 'Recherche IA activée ; renseignez d’abord l’URL de l’API et la Key',
      '原条件没有结果，已自动放宽关键词与星标': 'La requête initiale n’a rien donné ; les mots-clés et les étoiles ont été assouplis automatiquement',
      '连接成功': 'Connexion réussie'
    },
    de: {
      '这句话刚搜过，直接复用上次的理解结果': 'Diese Anfrage wurde gerade gesucht; vorherige Interpretation wird wiederverwendet',
      '先填写 API Key': 'Gib zuerst einen API Key ein',
      '已开启 AI 搜索，先填好接口地址和 Key': 'KI-Suche aktiviert; trage zuerst API-URL und Key ein',
      '原条件没有结果，已自动放宽关键词与星标': 'Die ursprüngliche Anfrage lieferte nichts; Keywords und Sterne wurden automatisch gelockert',
      '连接成功': 'Verbindung erfolgreich'
    },
    es: {
      '这句话刚搜过，直接复用上次的理解结果': 'Esta consulta se acaba de buscar; se reutiliza la interpretación anterior',
      '先填写 API Key': 'Introduce primero una API Key',
      '已开启 AI 搜索，先填好接口地址和 Key': 'Búsqueda IA activada; introduce primero la URL de la API y la Key',
      '原条件没有结果，已自动放宽关键词与星标': 'La consulta original no devolvió nada; las palabras clave y las estrellas se relajaron automáticamente',
      '连接成功': 'Conexión correcta'
    },
    ru: {
      '这句话刚搜过，直接复用上次的理解结果': 'Этот запрос только что искали; используется предыдущая интерпретация',
      '先填写 API Key': 'Сначала введите API Key',
      '已开启 AI 搜索，先填好接口地址和 Key': 'Поиск ИИ включён; сначала укажите URL API и Key',
      '原条件没有结果，已自动放宽关键词与星标': 'Исходный запрос ничего не дал; ключевые слова и звёзды были автоматически ослаблены',
      '连接成功': 'Подключение успешно'
    },
    pt: {
      '这句话刚搜过，直接复用上次的理解结果': 'Esta consulta acabou de ser pesquisada; reutilizando a interpretação anterior',
      '先填写 API Key': 'Digite primeiro uma API Key',
      '已开启 AI 搜索，先填好接口地址和 Key': 'Busca por IA ativada; preencha primeiro a URL da API e a Key',
      '原条件没有结果，已自动放宽关键词与星标': 'A consulta original não retornou nada; palavras-chave e estrelas foram relaxadas automaticamente',
      '连接成功': 'Conexão bem-sucedida'
    }
  };
  Object.keys(TOAST2).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    Object.keys(TOAST2[code]).forEach(function (key) { DICT[code][key] = TOAST2[code][key]; });
  });

  var BTNS = {
    en: { '删除': 'Delete' },
    'zh-TW': { '删除': '刪除' },
    ja: { '删除': '削除' },
    ko: { '删除': '삭제' },
    fr: { '删除': 'Supprimer' },
    de: { '删除': 'Löschen' },
    es: { '删除': 'Eliminar' },
    ru: { '删除': 'Удалить' },
    pt: { '删除': 'Excluir' }
  };
  Object.keys(BTNS).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    Object.keys(BTNS[code]).forEach(function (key) { DICT[code][key] = BTNS[code][key]; });
  });

  /* hover 提示与复制标签 */
  var TIPS = {
    en: {
      '点击看大图': 'View larger image',
      '收藏': 'Save to favorites',
      '点击移除这个条件，立即重搜': 'Click to remove this filter and search again',
      '拿这个关键词去做普通搜索，自己再改': 'Use this keyword in a normal search and edit it yourself',
      '忽略缓存，整篇重译': 'Ignore cache and translate the whole document again',
      '点击查看大图': 'Click to view larger image',
      '复制仓库地址': 'Copy repository URL',
      '仓库地址': 'Repository URL',
      '克隆命令': 'Clone command'
    },
    'zh-TW': {
      '点击看大图': '點擊看大圖',
      '收藏': '收藏',
      '点击移除这个条件，立即重搜': '點擊移除這個條件，立即重搜',
      '拿这个关键词去做普通搜索，自己再改': '拿這個關鍵詞去做普通搜尋，自己再改',
      '忽略缓存，整篇重译': '忽略快取，整篇重譯',
      '点击查看大图': '點擊檢視大圖',
      '复制仓库地址': '複製倉庫位址',
      '仓库地址': '倉庫位址',
      '克隆命令': '複製指令'
    },
    ja: {
      '点击看大图': '画像を拡大表示',
      '收藏': 'お気に入り',
      '点击移除这个条件，立即重搜': 'この条件を削除して再検索',
      '拿这个关键词去做普通搜索，自己再改': 'このキーワードで通常検索して自分で編集',
      '忽略缓存，整篇重译': 'キャッシュを無視して全文を再翻訳',
      '点击查看大图': 'クリックで拡大表示',
      '复制仓库地址': 'リポジトリ URL をコピー',
      '仓库地址': 'リポジトリ URL',
      '克隆命令': 'クローンコマンド'
    },
    ko: {
      '点击看大图': '큰 이미지 보기',
      '收藏': '즐겨찾기',
      '点击移除这个条件，立即重搜': '이 조건을 제거하고 다시 검색',
      '拿这个关键词去做普通搜索，自己再改': '이 키워드로 일반 검색 후 직접 수정',
      '忽略缓存，整篇重译': '캐시를 무시하고 전체 다시 번역',
      '点击查看大图': '클릭하여 큰 이미지 보기',
      '复制仓库地址': '저장소 주소 복사',
      '仓库地址': '저장소 주소',
      '克隆命令': '클론 명령'
    },
    fr: {
      '点击看大图': 'Voir l’image en grand',
      '收藏': 'Ajouter aux favoris',
      '点击移除这个条件，立即重搜': 'Cliquer pour retirer ce filtre et relancer la recherche',
      '拿这个关键词去做普通搜索，自己再改': 'Utiliser ce mot-clé dans une recherche normale puis le modifier',
      '忽略缓存，整篇重译': 'Ignorer le cache et retraduire tout le document',
      '点击查看大图': 'Cliquer pour agrandir',
      '复制仓库地址': 'Copier l’URL du dépôt',
      '仓库地址': 'URL du dépôt',
      '克隆命令': 'Commande de clonage'
    },
    de: {
      '点击看大图': 'Großes Bild ansehen',
      '收藏': 'Zu Favoriten hinzufügen',
      '点击移除这个条件，立即重搜': 'Diesen Filter entfernen und erneut suchen',
      '拿这个关键词去做普通搜索，自己再改': 'Dieses Keyword in einer normalen Suche verwenden und selbst anpassen',
      '忽略缓存，整篇重译': 'Cache ignorieren und das ganze Dokument neu übersetzen',
      '点击查看大图': 'Klicken, um das Bild zu vergrößern',
      '复制仓库地址': 'Repository-URL kopieren',
      '仓库地址': 'Repository-URL',
      '克隆命令': 'Klon-Befehl'
    },
    es: {
      '点击看大图': 'Ver la imagen ampliada',
      '收藏': 'Añadir a favoritos',
      '点击移除这个条件，立即重搜': 'Haz clic para quitar este filtro y buscar de nuevo',
      '拿这个关键词去做普通搜索，自己再改': 'Usar esta palabra clave en una búsqueda normal y editarla',
      '忽略缓存，整篇重译': 'Ignorar la caché y traduzir todo el documento de nuevo',
      '点击查看大图': 'Haz clic para ampliar',
      '复制仓库地址': 'Copiar URL del repositorio',
      '仓库地址': 'URL del repositorio',
      '克隆命令': 'Comando de clonación'
    },
    ru: {
      '点击看大图': 'Открыть изображение',
      '收藏': 'В избранное',
      '点击移除这个条件，立即重搜': 'Нажмите, чтобы убрать условие и повторить поиск',
      '拿这个关键词去做普通搜索，自己再改': 'Использовать это ключевое слово в обычном поиске и изменить его',
      '忽略缓存，整篇重译': 'Игнорировать кеш и перевести весь документ заново',
      '点击查看大图': 'Нажмите, чтобы увеличить',
      '复制仓库地址': 'Копировать URL репозитория',
      '仓库地址': 'URL репозитория',
      '克隆命令': 'Команда клонирования'
    },
    pt: {
      '点击看大图': 'Ver imagem ampliada',
      '收藏': 'Adicionar aos favoritos',
      '点击移除这个条件，立即重搜': 'Clique para remover este filtro e buscar novamente',
      '拿这个关键词去做普通搜索，自己再改': 'Usar esta palavra-chave em uma busca normal e editá-la',
      '忽略缓存，整篇重译': 'Ignorar o cache e traduzir todo o documento novamente',
      '点击查看大图': 'Clique para ampliar',
      '复制仓库地址': 'Copiar URL do repositório',
      '仓库地址': 'URL do repositório',
      '克隆命令': 'Comando de clonagem'
    }
  };
  Object.keys(TIPS).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    Object.keys(TIPS[code]).forEach(function (key) { DICT[code][key] = TIPS[code][key]; });
  });

  /* 收藏 / 最近浏览页的标题与空状态说明 */
  var MORE = {
    en: {
      '我的收藏': 'My favorites',
      '最近浏览': 'Recently viewed',
      '在任意项目卡片上点击书签图标，就会收进这里。收藏数据只保存在本机浏览器。': 'Click the bookmark icon on any project card to save it here. Favorites are stored only in this browser.',
      '点开任意项目查看详情，它就会出现在这里，方便下次继续。': 'Open any project to view its details; it will appear here so you can continue next time.',
      '去发现项目': 'Discover projects'
    },
    'zh-TW': {
      '我的收藏': '我的收藏',
      '最近浏览': '最近瀏覽',
      '在任意项目卡片上点击书签图标，就会收进这里。收藏数据只保存在本机浏览器。': '在任意專案卡片上點擊書籤圖示，就會收進這裡。收藏資料只保存在本機瀏覽器。',
      '点开任意项目查看详情，它就会出现在这里，方便下次继续。': '點開任意專案查看詳情，它就會出現在這裡，方便下次繼續。',
      '去发现项目': '去發現專案'
    },
    ja: {
      '我的收藏': 'お気に入り',
      '最近浏览': '最近の閲覧',
      '在任意项目卡片上点击书签图标，就会收进这里。收藏数据只保存在本机浏览器。': 'プロジェクトカードのブックマークアイコンを押すと、ここに保存されます。お気に入りはこのブラウザにのみ保存されます。',
      '点开任意项目查看详情，它就会出现在这里，方便下次继续。': '任意のプロジェクトを開くと、ここに表示され、次回続きを確認できます。',
      '去发现项目': 'プロジェクトを探す'
    },
    ko: {
      '我的收藏': '내 즐겨찾기',
      '最近浏览': '최근 본 항목',
      '在任意项目卡片上点击书签图标，就会收进这里。收藏数据只保存在本机浏览器。': '프로젝트 카드의 북마크 아이콘을 클릭하면 여기에 저장됩니다. 즐겨찾기는 이 브라우저에만 저장됩니다.',
      '点开任意项目查看详情，它就会出现在这里，方便下次继续。': '프로젝트를 열어 상세를 보면 여기에 표시되어 다음에 이어볼 수 있습니다.',
      '去发现项目': '프로젝트 찾기'
    },
    fr: {
      '我的收藏': 'Mes favoris',
      '最近浏览': 'Consultés récemment',
      '在任意项目卡片上点击书签图标，就会收进这里。收藏数据只保存在本机浏览器。': 'Cliquez sur l’icône de signet d’une carte de projet pour l’enregistrer ici. Les favoris sont stockés uniquement dans ce navigateur.',
      '点开任意项目查看详情，它就会出现在这里，方便下次继续。': 'Ouvrez un projet pour voir ses détails ; il apparaîtra ici pour reprendre plus tard.',
      '去发现项目': 'Découvrir des projets'
    },
    de: {
      '我的收藏': 'Meine Favoriten',
      '最近浏览': 'Zuletzt angesehen',
      '在任意项目卡片上点击书签图标，就会收进这里。收藏数据只保存在本机浏览器。': 'Klicke auf das Lesezeichen-Symbol einer Projektkarte, um sie hier zu speichern. Favoriten werden nur in diesem Browser gespeichert.',
      '点开任意项目查看详情，它就会出现在这里，方便下次继续。': 'Öffne ein Projekt, um Details zu sehen; es erscheint dann hier für später.',
      '去发现项目': 'Projekte entdecken'
    },
    es: {
      '我的收藏': 'Mis favoritos',
      '最近浏览': 'Vistos recientemente',
      '在任意项目卡片上点击书签图标，就会收进这里。收藏数据只保存在本机浏览器。': 'Haz clic en el icono de marcador de cualquier tarjeta de proyecto para guardarlo aquí. Los favoritos se guardan solo en este navegador.',
      '点开任意项目查看详情，它就会出现在这里，方便下次继续。': 'Abre cualquier proyecto para ver sus detalles; aparecerá aquí para continuar la próxima vez.',
      '去发现项目': 'Descubrir proyectos'
    },
    ru: {
      '我的收藏': 'Моё избранное',
      '最近浏览': 'Недавно просмотренные',
      '在任意项目卡片上点击书签图标，就会收进这里。收藏数据只保存在本机浏览器。': 'Нажмите на значок закладки на карточке проекта, чтобы сохранить его здесь. Избранное хранится только в этом браузере.',
      '点开任意项目查看详情，它就会出现在这里，方便下次继续。': 'Откройте любой проект, чтобы посмотреть детали; он появится здесь для следующего раза.',
      '去发现项目': 'Найти проекты'
    },
    pt: {
      '我的收藏': 'Meus favoritos',
      '最近浏览': 'Vistos recentemente',
      '在任意项目卡片上点击书签图标，就会收进这里。收藏数据只保存在本机浏览器。': 'Clique no ícone de favorito em qualquer cartão de projeto para salvá-lo aqui. Os favoritos ficam apenas neste navegador.',
      '点开任意项目查看详情，它就会出现在这里，方便下次继续。': 'Abra qualquer projeto para ver os detalhes; ele aparecerá aqui para continuar depois.',
      '去发现项目': 'Descobrir projetos'
    }
  };
  Object.keys(MORE).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    Object.keys(MORE[code]).forEach(function (key) { DICT[code][key] = MORE[code][key]; });
  });

  /* 搜索无结果 */
  var SEARCH = {
    en: {
      '没有找到匹配的项目': 'No matching projects found',
      '换一个关键词，或把筛选条件放宽一点。也可以直接用 GitHub 语法，比如 language:rust stars:>2000。': 'Try another keyword or relax the filters. You can also use GitHub syntax directly, such as language:rust stars:>2000.'
    },
    'zh-TW': {
      '没有找到匹配的项目': '沒有找到符合的專案',
      '换一个关键词，或把筛选条件放宽一点。也可以直接用 GitHub 语法，比如 language:rust stars:>2000。': '換一個關鍵詞，或把篩選條件放寬一點。也可以直接用 GitHub 語法，例如 language:rust stars:>2000。'
    },
    ja: {
      '没有找到匹配的项目': '一致するプロジェクトが見つかりません',
      '换一个关键词，或把筛选条件放宽一点。也可以直接用 GitHub 语法，比如 language:rust stars:>2000。': 'キーワードを変えるか、フィルター条件を緩めてください。language:rust stars:>2000 のような GitHub 構文も直接使えます。'
    },
    ko: {
      '没有找到匹配的项目': '일치하는 프로젝트를 찾지 못했습니다',
      '换一个关键词，或把筛选条件放宽一点。也可以直接用 GitHub 语法，比如 language:rust stars:>2000。': '다른 키워드를 쓰거나 필터 조건을 완화해 보세요. language:rust stars:>2000 같은 GitHub 문법도 직접 사용할 수 있습니다.'
    },
    fr: {
      '没有找到匹配的项目': 'Aucun projet correspondant',
      '换一个关键词，或把筛选条件放宽一点。也可以直接用 GitHub 语法，比如 language:rust stars:>2000。': 'Essayez un autre mot-clé ou assouplissez les filtres. Vous pouvez aussi utiliser directement la syntaxe GitHub, comme language:rust stars:>2000.'
    },
    de: {
      '没有找到匹配的项目': 'Keine passenden Projekte gefunden',
      '换一个关键词，或把筛选条件放宽一点。也可以直接用 GitHub 语法，比如 language:rust stars:>2000。': 'Versuche ein anderes Keyword oder lockere die Filter. Du kannst auch direkt GitHub-Syntax verwenden, etwa language:rust stars:>2000.'
    },
    es: {
      '没有找到匹配的项目': 'No se encontraron proyectos coincidentes',
      '换一个关键词，或把筛选条件放宽一点。也可以直接用 GitHub 语法，比如 language:rust stars:>2000。': 'Prueba otra palabra clave o relaja los filtros. También puedes usar directamente la sintaxis de GitHub, como language:rust stars:>2000.'
    },
    ru: {
      '没有找到匹配的项目': 'Подходящих проектов не найдено',
      '换一个关键词，或把筛选条件放宽一点。也可以直接用 GitHub 语法，比如 language:rust stars:>2000。': 'Попробуйте другой запрос или ослабьте фильтры. Можно также использовать синтаксис GitHub, например language:rust stars:>2000.'
    },
    pt: {
      '没有找到匹配的项目': 'Nenhum projeto correspondente encontrado',
      '换一个关键词，或把筛选条件放宽一点。也可以直接用 GitHub 语法，比如 language:rust stars:>2000。': 'Tente outra palavra-chave ou relaxe os filtros. Você também pode usar a sintaxe do GitHub diretamente, como language:rust stars:>2000.'
    }
  };
  Object.keys(SEARCH).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    Object.keys(SEARCH[code]).forEach(function (key) { DICT[code][key] = SEARCH[code][key]; });
  });

  /* 输入框占位文案 */
  var PLACE = {
    en: {
      '直接问，比如「怎么本地跑起来」「License 允许商用吗」': 'Ask directly, e.g. "How do I run it locally?" "Does the license allow commercial use?"',
      '比如：帮我找 3 个适合上手的 Go 微服务框架': 'e.g. Find 3 beginner-friendly Go microservice frameworks',
      '3-20 位字母 / 数字 / _ . -': '3-20 letters / digits / _ . -',
      '不填就用账号名': 'Leave blank to use the account name',
      '输入账号': 'Enter account',
      '输入密码': 'Enter password'
    },
    'zh-TW': {
      '直接问，比如「怎么本地跑起来」「License 允许商用吗」': '直接問，例如「怎麼在本機跑起來」「License 允許商用嗎」',
      '比如：帮我找 3 个适合上手的 Go 微服务框架': '例如：幫我找 3 個適合上手的 Go 微服務框架',
      '3-20 位字母 / 数字 / _ . -': '3-20 位字母 / 數字 / _ . -',
      '不填就用账号名': '不填就用帳號名',
      '输入账号': '輸入帳號',
      '输入密码': '輸入密碼'
    },
    ja: {
      '直接问，比如「怎么本地跑起来」「License 允许商用吗」': '直接聞いてください。例：「ローカルでの起動方法」「License で商用利用は可能か」',
      '比如：帮我找 3 个适合上手的 Go 微服务框架': '例：初心者向けの Go マイクロサービスフレームワークを 3 つ探す',
      '3-20 位字母 / 数字 / _ . -': '3〜20 文字の英数字 / _ . -',
      '不填就用账号名': '未入力ならアカウント名を使用',
      '输入账号': 'アカウントを入力',
      '输入密码': 'パスワードを入力'
    },
    ko: {
      '直接问，比如「怎么本地跑起来」「License 允许商用吗」': '바로 질문하세요. 예: "로컬에서 어떻게 실행하나요?" "License로 상업적 사용이 가능한가요?"',
      '比如：帮我找 3 个适合上手的 Go 微服务框架': '예: 초보자에게 맞는 Go 마이크로서비스 프레임워크 3개 찾기',
      '3-20 位字母 / 数字 / _ . -': '3-20자 영문 / 숫자 / _ . -',
      '不填就用账号名': '비우면 계정 이름 사용',
      '输入账号': '계정 입력',
      '输入密码': '비밀번호 입력'
    },
    fr: {
      '直接问，比如「怎么本地跑起来」「License 允许商用吗」': 'Posez directement la question, par ex. « Comment le lancer en local ? » « La licence permet-elle un usage commercial ? »',
      '比如：帮我找 3 个适合上手的 Go 微服务框架': 'Ex. : Trouve 3 frameworks de microservices Go adaptés aux débutants',
      '3-20 位字母 / 数字 / _ . -': '3-20 lettres / chiffres / _ . -',
      '不填就用账号名': 'Laisser vide pour utiliser le nom du compte',
      '输入账号': 'Saisir le compte',
      '输入密码': 'Saisir le mot de passe'
    },
    de: {
      '直接问，比如「怎么本地跑起来」「License 允许商用吗」': 'Frag direkt, z. B. „Wie starte ich es lokal?“ „Erlaubt die License kommerzielle Nutzung?“',
      '比如：帮我找 3 个适合上手的 Go 微服务框架': 'Z. B.: Finde 3 anfängerfreundliche Go-Microservice-Frameworks',
      '3-20 位字母 / 数字 / _ . -': '3-20 Buchstaben / Ziffern / _ . -',
      '不填就用账号名': 'Leer lassen, um den Kontonamen zu verwenden',
      '输入账号': 'Konto eingeben',
      '输入密码': 'Passwort eingeben'
    },
    es: {
      '直接问，比如「怎么本地跑起来」「License 允许商用吗」': 'Pregunta directamente, p. ej. «¿Cómo lo ejecuto en local?» «¿La License permite uso comercial?»',
      '比如：帮我找 3 个适合上手的 Go 微服务框架': 'P. ej.: Encuentra 3 frameworks de microservicios Go para principiantes',
      '3-20 位字母 / 数字 / _ . -': '3-20 letras / dígitos / _ . -',
      '不填就用账号名': 'Déjalo vacío para usar el nombre de la cuenta',
      '输入账号': 'Introduce la cuenta',
      '输入密码': 'Introduce la contraseña'
    },
    ru: {
      '直接问，比如「怎么本地跑起来」「License 允许商用吗」': 'Спросите напрямую, например: «Как запустить локально?» «Разрешает ли License коммерческое использование?»',
      '比如：帮我找 3 个适合上手的 Go 微服务框架': 'Например: найди 3 простых фреймворка микросервисов на Go',
      '3-20 位字母 / 数字 / _ . -': '3–20 букв / цифр / _ . -',
      '不填就用账号名': 'Оставьте пустым, чтобы использовать имя аккаунта',
      '输入账号': 'Введите аккаунт',
      '输入密码': 'Введите пароль'
    },
    pt: {
      '直接问，比如「怎么本地跑起来」「License 允许商用吗」': 'Pergunte diretamente, por exemplo: «Como executo localmente?» «A License permite uso comercial?»',
      '比如：帮我找 3 个适合上手的 Go 微服务框架': 'Ex.: Encontre 3 frameworks de microsserviços Go para iniciantes',
      '3-20 位字母 / 数字 / _ . -': '3-20 letras / dígitos / _ . -',
      '不填就用账号名': 'Deixe em branco para usar o nome da conta',
      '输入账号': 'Digite a conta',
      '输入密码': 'Digite a senha'
    }
  };
  Object.keys(PLACE).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    Object.keys(PLACE[code]).forEach(function (key) { DICT[code][key] = PLACE[code][key]; });
  });

  var current = 'zh-CN';
  var applying = false;
  var trackedNodes = new WeakMap();   // textNode -> 原文
  var trackedAttrs = new WeakMap();   // element -> { attr: 原文 }
  var ATTRS = ['placeholder', 'title', 'aria-label'];

  /* 带数字/计数的动态句子用正则兜底 */
  var PATTERNS = {
    en: [
      [/^过去 7 天创建、星标数最高的项目 · 共 (.+) 个候选$/, 'Created in the last 7 days · $1 candidates'],
      [/^搜索 (.+) · 核心 (.+)$/, 'Search $1 · Core $2']
    ],
    'zh-TW': [
      [/^过去 7 天创建、星标数最高的项目 · 共 (.+) 个候选$/, '過去 7 天建立、星標數最高的專案 · 共 $1 個候選'],
      [/^搜索 (.+) · 核心 (.+)$/, '搜尋 $1 · 核心 $2']
    ],
    ja: [
      [/^过去 7 天创建、星标数最高的项目 · 共 (.+) 个候选$/, '過去 7 日間に作成され、スター数が最も多いプロジェクト · 候補 $1 件'],
      [/^搜索 (.+) · 核心 (.+)$/, '検索 $1 · コア $2']
    ],
    ko: [
      [/^过去 7 天创建、星标数最高的项目 · 共 (.+) 个候选$/, '최근 7일 내 생성, 스타가 가장 많은 프로젝트 · 후보 $1개'],
      [/^搜索 (.+) · 核心 (.+)$/, '검색 $1 · 코어 $2']
    ],
    fr: [
      [/^过去 7 天创建、星标数最高的项目 · 共 (.+) 个候选$/, 'Créés ces 7 derniers jours, les plus étoilés · $1 candidats'],
      [/^搜索 (.+) · 核心 (.+)$/, 'Recherche $1 · Cœur $2']
    ],
    de: [
      [/^过去 7 天创建、星标数最高的项目 · 共 (.+) 个候选$/, 'In den letzten 7 Tagen erstellt · $1 Kandidaten'],
      [/^搜索 (.+) · 核心 (.+)$/, 'Suche $1 · Kern $2']
    ],
    es: [
      [/^过去 7 天创建、星标数最高的项目 · 共 (.+) 个候选$/, 'Creados en los últimos 7 días · $1 candidatos'],
      [/^搜索 (.+) · 核心 (.+)$/, 'Busca $1 · Core $2']
    ],
    ru: [
      [/^过去 7 天创建、星标数最高的项目 · 共 (.+) 个候选$/, 'Создано за последние 7 дней · кандидатов: $1'],
      [/^搜索 (.+) · 核心 (.+)$/, 'Поиск $1 · Ядро $2']
    ],
    pt: [
      [/^过去 7 天创建、星标数最高的项目 · 共 (.+) 个候选$/, 'Criados nos últimos 7 dias · $1 candidatos'],
      [/^搜索 (.+) · 核心 (.+)$/, 'Busca $1 · Core $2']
    ]
  };

  /* 动态拼接句子的补充规则：计数、缓存状态、AI 搜索标题与推荐说明 */
  var DYN_PATTERNS = {
    en: [
      [/^加载更多（第 (.+) 页）$/, 'Load more (page $1)'],
      [/^本地缓存 · (.+) 字$/, 'Cached · $1 chars'],
      [/^刚生成 · (.+) 字$/, 'Just generated · $1 chars'],
      [/^正在看译文 · 本地缓存$/, 'Viewing translation · cached'],
      [/^正在看译文 · (.+) 段$/, 'Viewing translation · $1 segments'],
      [/^译文已就绪 · (.+) 段$/, 'Translation ready · $1 segments'],
      [/^已取消，还有 (.+) 段没翻$/, 'Cancelled · $1 segments untranslated'],
      [/^只翻了原文前 (.+) 段，(.+) 段保留英文原文$/, 'Only the first $1 segments were translated; $2 keep the English original'],
      [/^TOP 贡献者 · (.+) 人$/, 'TOP contributors · $1'],
      [/^这个项目已经有 (.+) 位贡献者。想加入？先读一遍 CONTRIBUTING 指南，从 good first issue 开始最省力。$/, 'This project already has $1 contributors. Want to join? Read CONTRIBUTING first and start with a good first issue.'],
      [/^上次看的是 (.+) · 可以接着问它$/, 'Last viewed: $1 · ask a follow-up'],
      [/^AI 搜索 · (.+)$/, 'AI search · $1'],
      [/^自然语言已转成检索条件 · 共 (.+) 个仓库 · 已加载 (.+)$/, 'Natural language converted to filters · $1 repos · $2 loaded'],
      [/^AI 总结：(.+)$/, 'AI summary: $1'],
      [/^窗口内创建并快速获得关注的项目 · 共 (.+) 个$/, 'Projects created recently and gaining traction fast · $1 total'],
      [/^全站星标数 50k\+ 的顶级仓库 · 共 (.+) 个$/, 'Top repositories with 50k+ stars · $1 total'],
      [/^共 (.+) 个仓库 · 已加载 (.+) 页$/, '$1 repos · $2 loaded'],
      [/^最近查看过的 (.+) 个仓库$/, '$1 repos viewed recently'],
      [/^读取仓库信息失败：(.*)$/, 'Failed to load repository info: $1'],
      [/^正在拉取 (.+) 个仓库的真实数据…$/, 'Fetching live data for $1 repos…'],
      [/^AI 选出了 (.+) 个推荐$/, 'AI selected $1 recommendations'],
      [/^(.+) · 复用上次结果$/, '$1 · Reused previous result'],
      [/^(\d+) 轮$/, '$1 turns'],
      [/^(\d+) 条消息$/, '$1 messages'],
      [/^共 (\d+) 个仓库 · 保存在本机浏览器$/, '$1 repos · saved in this browser']
    ],
    'zh-TW': [
      [/^加载更多（第 (.+) 页）$/, '載入更多（第 $1 頁）'],
      [/^本地缓存 · (.+) 字$/, '本地快取 · $1 字'],
      [/^刚生成 · (.+) 字$/, '剛生成 · $1 字'],
      [/^正在看译文 · 本地缓存$/, '正在看譯文 · 本地快取'],
      [/^正在看译文 · (.+) 段$/, '正在看譯文 · $1 段'],
      [/^译文已就绪 · (.+) 段$/, '譯文已就緒 · $1 段'],
      [/^已取消，还有 (.+) 段没翻$/, '已取消，還有 $1 段沒翻'],
      [/^只翻了原文前 (.+) 段，(.+) 段保留英文原文$/, '只翻了原文前 $1 段，$2 段保留英文原文'],
      [/^TOP 贡献者 · (.+) 人$/, 'TOP 貢獻者 · $1 人'],
      [/^这个项目已经有 (.+) 位贡献者。想加入？先读一遍 CONTRIBUTING 指南，从 good first issue 开始最省力。$/, '這個專案已經有 $1 位貢獻者。想加入？先讀一遍 CONTRIBUTING 指南，從 good first issue 開始最省力。'],
      [/^上次看的是 (.+) · 可以接着问它$/, '上次看的是 $1 · 可以接著問它'],
      [/^AI 搜索 · (.+)$/, 'AI 搜尋 · $1'],
      [/^自然语言已转成检索条件 · 共 (.+) 个仓库 · 已加载 (.+)$/, '自然語言已轉成檢索條件 · 共 $1 個倉庫 · 已載入 $2'],
      [/^AI 总结：(.+)$/, 'AI 總結：$1'],
      [/^窗口内创建并快速获得关注的项目 · 共 (.+) 个$/, '近期建立並快速獲得關注的專案 · 共 $1 個'],
      [/^全站星标数 50k\+ 的顶级仓库 · 共 (.+) 个$/, '全站星標數 50k+ 的頂級倉庫 · 共 $1 個'],
      [/^共 (.+) 个仓库 · 已加载 (.+) 页$/, '共 $1 個倉庫 · 已載入 $2 頁'],
      [/^最近查看过的 (.+) 个仓库$/, '最近查看過的 $1 個倉庫'],
      [/^读取仓库信息失败：(.*)$/, '讀取倉庫資訊失敗：$1'],
      [/^正在拉取 (.+) 个仓库的真实数据…$/, '正在拉取 $1 個倉庫的真實資料…'],
      [/^AI 选出了 (.+) 个推荐$/, 'AI 選出了 $1 個推薦'],
      [/^(.+) · 复用上次结果$/, '$1 · 沿用上次結果'],
      [/^(\d+) 轮$/, '$1 輪'],
      [/^(\d+) 条消息$/, '$1 則訊息'],
      [/^共 (\d+) 个仓库 · 保存在本机浏览器$/, '共 $1 個倉庫 · 保存在本機瀏覽器']
    ],
    ja: [
      [/^加载更多（第 (.+) 页）$/, 'さらに読み込む（$1 ページ目）'],
      [/^本地缓存 · (.+) 字$/, 'キャッシュ · $1 文字'],
      [/^刚生成 · (.+) 字$/, '生成直後 · $1 文字'],
      [/^正在看译文 · 本地缓存$/, '翻訳を表示中 · キャッシュ'],
      [/^正在看译文 · (.+) 段$/, '翻訳を表示中 · $1 段落'],
      [/^译文已就绪 · (.+) 段$/, '翻訳の準備完了 · $1 段落'],
      [/^已取消，还有 (.+) 段没翻$/, 'キャンセル済み、$1 段落が未翻訳'],
      [/^只翻了原文前 (.+) 段，(.+) 段保留英文原文$/, '原文の先頭 $1 段落のみ翻訳済み、$2 段落は英語のまま'],
      [/^TOP 贡献者 · (.+) 人$/, 'TOP コントリビューター · $1 人'],
      [/^这个项目已经有 (.+) 位贡献者。想加入？先读一遍 CONTRIBUTING 指南，从 good first issue 开始最省力。$/, 'このプロジェクトには $1 人のコントリビューターがいます。参加するなら CONTRIBUTING を読み、good first issue から始めると簡単です。'],
      [/^上次看的是 (.+) · 可以接着问它$/, '前回見たのは $1 · 続けて質問できます'],
      [/^AI 搜索 · (.+)$/, 'AI 検索 · $1'],
      [/^自然语言已转成检索条件 · 共 (.+) 个仓库 · 已加载 (.+)$/, '自然言語を検索条件に変換 · リポジトリ $1 件 · $2 件読み込み済み'],
      [/^AI 总结：(.+)$/, 'AI 要約：$1'],
      [/^窗口内创建并快速获得关注的项目 · 共 (.+) 个$/, '最近作成され注目を集めているプロジェクト · 全 $1 件'],
      [/^全站星标数 50k\+ 的顶级仓库 · 共 (.+) 个$/, 'スター 50k+ のトップリポジトリ · 全 $1 件'],
      [/^共 (.+) 个仓库 · 已加载 (.+) 页$/, 'リポジトリ $1 件 · $2 ページ読み込み済み'],
      [/^最近查看过的 (.+) 个仓库$/, '最近見た $1 件のリポジトリ'],
      [/^读取仓库信息失败：(.*)$/, 'リポジトリ情報の取得に失敗：$1'],
      [/^正在拉取 (.+) 个仓库的真实数据…$/, '$1 件のリポジトリの実データを取得中…'],
      [/^AI 选出了 (.+) 个推荐$/, 'AI が $1 件を選出しました'],
      [/^(.+) · 复用上次结果$/, '$1 · 前回の結果を再利用'],
      [/^(\d+) 轮$/, '$1 ターン'],
      [/^(\d+) 条消息$/, '$1 件のメッセージ'],
      [/^共 (\d+) 个仓库 · 保存在本机浏览器$/, '$1 件のリポジトリ · このブラウザに保存']
    ],
    ko: [
      [/^加载更多（第 (.+) 页）$/, '더 보기 ($1페이지)'],
      [/^本地缓存 · (.+) 字$/, '캐시됨 · $1자'],
      [/^刚生成 · (.+) 字$/, '방금 생성 · $1자'],
      [/^正在看译文 · 本地缓存$/, '번역 보기 중 · 캐시됨'],
      [/^正在看译文 · (.+) 段$/, '번역 보기 중 · $1개 구간'],
      [/^译文已就绪 · (.+) 段$/, '번역 준비 완료 · $1개 구간'],
      [/^已取消，还有 (.+) 段没翻$/, '취소됨 · $1개 구간 미번역'],
      [/^只翻了原文前 (.+) 段，(.+) 段保留英文原文$/, '원문 처음 $1개 구간만 번역됨 · $2개 구간은 영어 원문 유지'],
      [/^TOP 贡献者 · (.+) 人$/, 'TOP 기여자 · $1명'],
      [/^这个项目已经有 (.+) 位贡献者。想加入？先读一遍 CONTRIBUTING 指南，从 good first issue 开始最省力。$/, '이 프로젝트에는 이미 $1명의 기여자가 있습니다. 참여하려면 CONTRIBUTING을 읽고 good first issue부터 시작하세요.'],
      [/^上次看的是 (.+) · 可以接着问它$/, '마지막으로 본 것: $1 · 이어서 질문할 수 있습니다'],
      [/^AI 搜索 · (.+)$/, 'AI 검색 · $1'],
      [/^自然语言已转成检索条件 · 共 (.+) 个仓库 · 已加载 (.+)$/, '자연어를 검색 조건으로 변환 · 저장소 $1개 · $2개 로드됨'],
      [/^AI 总结：(.+)$/, 'AI 요약: $1'],
      [/^窗口内创建并快速获得关注的项目 · 共 (.+) 个$/, '최근 생성되어 빠르게 주목받는 프로젝트 · 총 $1개'],
      [/^全站星标数 50k\+ 的顶级仓库 · 共 (.+) 个$/, '스타 50k+ 최상위 저장소 · 총 $1개'],
      [/^共 (.+) 个仓库 · 已加载 (.+) 页$/, '저장소 $1개 · $2페이지 로드됨'],
      [/^最近查看过的 (.+) 个仓库$/, '최근 본 저장소 $1개'],
      [/^读取仓库信息失败：(.*)$/, '저장소 정보를 불러오지 못했습니다: $1'],
      [/^正在拉取 (.+) 个仓库的真实数据…$/, '$1개 저장소의 실제 데이터를 불러오는 중…'],
      [/^AI 选出了 (.+) 个推荐$/, 'AI가 $1개를 선택했습니다'],
      [/^(.+) · 复用上次结果$/, '$1 · 이전 결과 재사용'],
      [/^(\d+) 轮$/, '$1턴'],
      [/^(\d+) 条消息$/, '$1개 메시지'],
      [/^共 (\d+) 个仓库 · 保存在本机浏览器$/, '$1개 저장소 · 이 브라우저에 저장됨']
    ],
    fr: [
      [/^加载更多（第 (.+) 页）$/, 'Charger plus (page $1)'],
      [/^本地缓存 · (.+) 字$/, 'En cache · $1 caractères'],
      [/^刚生成 · (.+) 字$/, 'Vient d’être généré · $1 caractères'],
      [/^正在看译文 · 本地缓存$/, 'Traduction affichée · en cache'],
      [/^正在看译文 · (.+) 段$/, 'Traduction affichée · $1 segments'],
      [/^译文已就绪 · (.+) 段$/, 'Traduction prête · $1 segments'],
      [/^已取消，还有 (.+) 段没翻$/, 'Annulé · $1 segments non traduits'],
      [/^只翻了原文前 (.+) 段，(.+) 段保留英文原文$/, 'Seuls les $1 premiers segments sont traduits ; $2 restent en anglais'],
      [/^TOP 贡献者 · (.+) 人$/, 'TOP contributeurs · $1'],
      [/^这个项目已经有 (.+) 位贡献者。想加入？先读一遍 CONTRIBUTING 指南，从 good first issue 开始最省力。$/, 'Ce projet compte déjà $1 contributeurs. Envie de rejoindre ? Lisez CONTRIBUTING et commencez par un good first issue.'],
      [/^上次看的是 (.+) · 可以接着问它$/, 'Dernière consultation : $1 · posez une question de suivi'],
      [/^AI 搜索 · (.+)$/, 'Recherche IA · $1'],
      [/^自然语言已转成检索条件 · 共 (.+) 个仓库 · 已加载 (.+)$/, 'Langage naturel converti en filtres · $1 dépôts · $2 chargés'],
      [/^AI 总结：(.+)$/, 'Résumé IA : $1'],
      [/^窗口内创建并快速获得关注的项目 · 共 (.+) 个$/, 'Projets récents qui gagnent vite en visibilité · $1 au total'],
      [/^全站星标数 50k\+ 的顶级仓库 · 共 (.+) 个$/, 'Dépôts phares avec 50k+ étoiles · $1 au total'],
      [/^共 (.+) 个仓库 · 已加载 (.+) 页$/, '$1 dépôts · $2 chargés'],
      [/^最近查看过的 (.+) 个仓库$/, '$1 dépôts consultés récemment'],
      [/^读取仓库信息失败：(.*)$/, 'Impossible de charger les informations du dépôt : $1'],
      [/^正在拉取 (.+) 个仓库的真实数据…$/, 'Chargement des données réelles de $1 dépôts…'],
      [/^AI 选出了 (.+) 个推荐$/, 'L’IA a sélectionné $1 recommandations'],
      [/^(.+) · 复用上次结果$/, '$1 · Résultat précédent réutilisé'],
      [/^(\d+) 轮$/, '$1 tours'],
      [/^(\d+) 条消息$/, '$1 messages'],
      [/^共 (\d+) 个仓库 · 保存在本机浏览器$/, '$1 dépôts · enregistrés dans ce navigateur']
    ],
    de: [
      [/^加载更多（第 (.+) 页）$/, 'Mehr laden (Seite $1)'],
      [/^本地缓存 · (.+) 字$/, 'Zwischengespeichert · $1 Zeichen'],
      [/^刚生成 · (.+) 字$/, 'Gerade erstellt · $1 Zeichen'],
      [/^正在看译文 · 本地缓存$/, 'Übersetzung wird angezeigt · zwischengespeichert'],
      [/^正在看译文 · (.+) 段$/, 'Übersetzung wird angezeigt · $1 Abschnitte'],
      [/^译文已就绪 · (.+) 段$/, 'Übersetzung bereit · $1 Abschnitte'],
      [/^已取消，还有 (.+) 段没翻$/, 'Abgebrochen · $1 Abschnitte unübersetzt'],
      [/^只翻了原文前 (.+) 段，(.+) 段保留英文原文$/, 'Nur die ersten $1 Abschnitte wurden übersetzt; $2 bleiben auf Englisch'],
      [/^TOP 贡献者 · (.+) 人$/, 'TOP-Mitwirkende · $1'],
      [/^这个项目已经有 (.+) 位贡献者。想加入？先读一遍 CONTRIBUTING 指南，从 good first issue 开始最省力。$/, 'Dieses Projekt hat bereits $1 Mitwirkende. Lust mitzumachen? Lies zuerst CONTRIBUTING und beginne mit einem good first issue.'],
      [/^上次看的是 (.+) · 可以接着问它$/, 'Zuletzt angesehen: $1 · stelle eine Folgefrage'],
      [/^AI 搜索 · (.+)$/, 'KI-Suche · $1'],
      [/^自然语言已转成检索条件 · 共 (.+) 个仓库 · 已加载 (.+)$/, 'Natürliche Sprache in Filter umgewandelt · $1 Repositories · $2 geladen'],
      [/^AI 总结：(.+)$/, 'KI-Zusammenfassung: $1'],
      [/^窗口内创建并快速获得关注的项目 · 共 (.+) 个$/, 'Kürzlich erstellt und schnell beachtet · $1 insgesamt'],
      [/^全站星标数 50k\+ 的顶级仓库 · 共 (.+) 个$/, 'Top-Repositories mit 50k+ Sternen · $1 insgesamt'],
      [/^共 (.+) 个仓库 · 已加载 (.+) 页$/, '$1 Repositories · $2 geladen'],
      [/^最近查看过的 (.+) 个仓库$/, '$1 zuletzt angesehene Repositories'],
      [/^读取仓库信息失败：(.*)$/, 'Repository-Info konnte nicht geladen werden: $1'],
      [/^正在拉取 (.+) 个仓库的真实数据…$/, 'Echte Daten von $1 Repositories werden geladen…'],
      [/^AI 选出了 (.+) 个推荐$/, 'Die KI hat $1 Empfehlungen ausgewählt'],
      [/^(.+) · 复用上次结果$/, '$1 · Vorheriges Ergebnis wiederverwendet'],
      [/^(\d+) 轮$/, '$1 Runden'],
      [/^(\d+) 条消息$/, '$1 Nachrichten'],
      [/^共 (\d+) 个仓库 · 保存在本机浏览器$/, '$1 Repositories · in diesem Browser gespeichert']
    ],
    es: [
      [/^加载更多（第 (.+) 页）$/, 'Cargar más (página $1)'],
      [/^本地缓存 · (.+) 字$/, 'En caché · $1 caracteres'],
      [/^刚生成 · (.+) 字$/, 'Recién generado · $1 caracteres'],
      [/^正在看译文 · 本地缓存$/, 'Viendo la traducción · en caché'],
      [/^正在看译文 · (.+) 段$/, 'Viendo la traducción · $1 segmentos'],
      [/^译文已就绪 · (.+) 段$/, 'Traducción lista · $1 segmentos'],
      [/^已取消，还有 (.+) 段没翻$/, 'Cancelado · $1 segmentos sin traducir'],
      [/^只翻了原文前 (.+) 段，(.+) 段保留英文原文$/, 'Solo se tradujeron los primeros $1 segmentos; $2 quedan en inglés'],
      [/^TOP 贡献者 · (.+) 人$/, 'TOP colaboradores · $1'],
      [/^这个项目已经有 (.+) 位贡献者。想加入？先读一遍 CONTRIBUTING 指南，从 good first issue 开始最省力。$/, 'Este proyecto ya tiene $1 colaboradores. ¿Quieres unirte? Lee CONTRIBUTING y empieza por un good first issue.'],
      [/^上次看的是 (.+) · 可以接着问它$/, 'Última visita: $1 · sigue preguntando'],
      [/^AI 搜索 · (.+)$/, 'Búsqueda IA · $1'],
      [/^自然语言已转成检索条件 · 共 (.+) 个仓库 · 已加载 (.+)$/, 'Lenguaje natural convertido en filtros · $1 repositorios · $2 cargados'],
      [/^AI 总结：(.+)$/, 'Resumen de IA: $1'],
      [/^窗口内创建并快速获得关注的项目 · 共 (.+) 个$/, 'Proyectos recientes que ganan visibilidad rápido · $1 en total'],
      [/^全站星标数 50k\+ 的顶级仓库 · 共 (.+) 个$/, 'Repositorios destacados con 50k+ estrellas · $1 en total'],
      [/^共 (.+) 个仓库 · 已加载 (.+) 页$/, '$1 repositorios · $2 cargados'],
      [/^最近查看过的 (.+) 个仓库$/, '$1 repositorios vistos recientemente'],
      [/^读取仓库信息失败：(.*)$/, 'No se pudo cargar la información del repositorio: $1'],
      [/^正在拉取 (.+) 个仓库的真实数据…$/, 'Cargando datos reales de $1 repositorios…'],
      [/^AI 选出了 (.+) 个推荐$/, 'La IA seleccionó $1 recomendaciones'],
      [/^(.+) · 复用上次结果$/, '$1 · Resultado anterior reutilizado'],
      [/^(\d+) 轮$/, '$1 turnos'],
      [/^(\d+) 条消息$/, '$1 mensajes'],
      [/^共 (\d+) 个仓库 · 保存在本机浏览器$/, '$1 repositorios · guardados en este navegador']
    ],
    ru: [
      [/^加载更多（第 (.+) 页）$/, 'Загрузить ещё (стр. $1)'],
      [/^本地缓存 · (.+) 字$/, 'Из кеша · $1 символов'],
      [/^刚生成 · (.+) 字$/, 'Только что создано · $1 символов'],
      [/^正在看译文 · 本地缓存$/, 'Просмотр перевода · из кеша'],
      [/^正在看译文 · (.+) 段$/, 'Просмотр перевода · $1 фрагментов'],
      [/^译文已就绪 · (.+) 段$/, 'Перевод готов · $1 фрагментов'],
      [/^已取消，还有 (.+) 段没翻$/, 'Отменено · $1 фрагментов без перевода'],
      [/^只翻了原文前 (.+) 段，(.+) 段保留英文原文$/, 'Переведены только первые $1 фрагментов; $2 остаются на английском'],
      [/^TOP 贡献者 · (.+) 人$/, 'TOP участников · $1'],
      [/^这个项目已经有 (.+) 位贡献者。想加入？先读一遍 CONTRIBUTING 指南，从 good first issue 开始最省力。$/, 'В проекте уже $1 участников. Хотите присоединиться? Сначала прочитайте CONTRIBUTING и начните с good first issue.'],
      [/^上次看的是 (.+) · 可以接着问它$/, 'Последний просмотр: $1 · можно задать следующий вопрос'],
      [/^AI 搜索 · (.+)$/, 'Поиск ИИ · $1'],
      [/^自然语言已转成检索条件 · 共 (.+) 个仓库 · 已加载 (.+)$/, 'Естественный язык преобразован в фильтры · репозиториев: $1 · загружено: $2'],
      [/^AI 总结：(.+)$/, 'Сводка ИИ: $1'],
      [/^窗口内创建并快速获得关注的项目 · 共 (.+) 个$/, 'Недавно созданные проекты, быстро набирающие внимание · всего $1'],
      [/^全站星标数 50k\+ 的顶级仓库 · 共 (.+) 个$/, 'Топ-репозитории с 50k+ звёзд · всего $1'],
      [/^共 (.+) 个仓库 · 已加载 (.+) 页$/, 'Репозиториев: $1 · загружено страниц: $2'],
      [/^最近查看过的 (.+) 个仓库$/, 'Недавно просмотрено репозиториев: $1'],
      [/^读取仓库信息失败：(.*)$/, 'Не удалось загрузить информацию о репозитории: $1'],
      [/^正在拉取 (.+) 个仓库的真实数据…$/, 'Загрузка реальных данных $1 репозиториев…'],
      [/^AI 选出了 (.+) 个推荐$/, 'ИИ выбрал $1 рекомендаций'],
      [/^(.+) · 复用上次结果$/, '$1 · Использован предыдущий результат'],
      [/^(\d+) 轮$/, '$1 раундов'],
      [/^(\d+) 条消息$/, '$1 сообщений'],
      [/^共 (\d+) 个仓库 · 保存在本机浏览器$/, 'Репозиториев: $1 · сохранено в этом браузере']
    ],
    pt: [
      [/^加载更多（第 (.+) 页）$/, 'Carregar mais (página $1)'],
      [/^本地缓存 · (.+) 字$/, 'Em cache · $1 caracteres'],
      [/^刚生成 · (.+) 字$/, 'Recém-gerado · $1 caracteres'],
      [/^正在看译文 · 本地缓存$/, 'Vendo a tradução · em cache'],
      [/^正在看译文 · (.+) 段$/, 'Vendo a tradução · $1 trechos'],
      [/^译文已就绪 · (.+) 段$/, 'Tradução pronta · $1 trechos'],
      [/^已取消，还有 (.+) 段没翻$/, 'Cancelado · $1 trechos sem tradução'],
      [/^只翻了原文前 (.+) 段，(.+) 段保留英文原文$/, 'Apenas os primeiros $1 trechos foram traduzidos; $2 permanecem em inglês'],
      [/^TOP 贡献者 · (.+) 人$/, 'TOP colaboradores · $1'],
      [/^这个项目已经有 (.+) 位贡献者。想加入？先读一遍 CONTRIBUTING 指南，从 good first issue 开始最省力。$/, 'Este projeto já tem $1 colaboradores. Quer participar? Leia o CONTRIBUTING e comece por uma good first issue.'],
      [/^上次看的是 (.+) · 可以接着问它$/, 'Última visualização: $1 · faça uma pergunta de acompanhamento'],
      [/^AI 搜索 · (.+)$/, 'Busca por IA · $1'],
      [/^自然语言已转成检索条件 · 共 (.+) 个仓库 · 已加载 (.+)$/, 'Linguagem natural convertida em filtros · $1 repositórios · $2 carregados'],
      [/^AI 总结：(.+)$/, 'Resumo da IA: $1'],
      [/^窗口内创建并快速获得关注的项目 · 共 (.+) 个$/, 'Projetos recentes que ganham destaque rápido · $1 no total'],
      [/^全站星标数 50k\+ 的顶级仓库 · 共 (.+) 个$/, 'Repositórios de destaque com 50k+ estrelas · $1 no total'],
      [/^共 (.+) 个仓库 · 已加载 (.+) 页$/, '$1 repositórios · $2 carregados'],
      [/^最近查看过的 (.+) 个仓库$/, '$1 repositórios vistos recentemente'],
      [/^读取仓库信息失败：(.*)$/, 'Falha ao carregar as informações do repositório: $1'],
      [/^正在拉取 (.+) 个仓库的真实数据…$/, 'Carregando dados reais de $1 repositórios…'],
      [/^AI 选出了 (.+) 个推荐$/, 'A IA selecionou $1 recomendações'],
      [/^(.+) · 复用上次结果$/, '$1 · Resultado anterior reutilizado'],
      [/^(\d+) 轮$/, '$1 turnos'],
      [/^(\d+) 条消息$/, '$1 mensagens'],
      [/^共 (\d+) 个仓库 · 保存在本机浏览器$/, '$1 repositórios · salvos neste navegador']
    ]
  };
  Object.keys(DYN_PATTERNS).forEach(function (code) {
    PATTERNS[code] = (PATTERNS[code] || []).concat(DYN_PATTERNS[code]);
  });

  /* 发布（Releases）文案：标题计数、查看全文、未命名、预发布、附件计数 */
  var RELEASE_PATTERNS = {
    en: [
      [/^最新发布 · (.+) 条$/, 'Latest releases · $1'],
      [/^查看完整说明 ↗$/, 'View full notes ↗'],
      [/^未命名版本$/, 'Untitled release'],
      [/^(.+) · 预发布$/, '$1 · pre-release'],
      [/^\+(\d+) 个附件$/, '+$1 assets']
    ],
    'zh-TW': [
      [/^最新发布 · (.+) 条$/, '最新發布 · $1 則'],
      [/^查看完整说明 ↗$/, '查看完整說明 ↗'],
      [/^未命名版本$/, '未命名版本'],
      [/^(.+) · 预发布$/, '$1 · 預發布'],
      [/^\+(\d+) 个附件$/, '+$1 個附件']
    ],
    ja: [
      [/^最新发布 · (.+) 条$/, '最新リリース · $1 件'],
      [/^查看完整说明 ↗$/, '完全な説明を見る ↗'],
      [/^未命名版本$/, '無題のリリース'],
      [/^(.+) · 预发布$/, '$1 · プレリリース'],
      [/^\+(\d+) 个附件$/, '+$1 個の添付ファイル']
    ],
    ko: [
      [/^最新发布 · (.+) 条$/, '최신 릴리스 · $1개'],
      [/^查看完整说明 ↗$/, '전체 설명 보기 ↗'],
      [/^未命名版本$/, '제목 없는 릴리스'],
      [/^(.+) · 预发布$/, '$1 · 사전 릴리스'],
      [/^\+(\d+) 个附件$/, '+$1개 첨부 파일']
    ],
    fr: [
      [/^最新发布 · (.+) 条$/, 'Dernières versions · $1'],
      [/^查看完整说明 ↗$/, 'Voir les notes complètes ↗'],
      [/^未命名版本$/, 'Version sans titre'],
      [/^(.+) · 预发布$/, '$1 · préversion'],
      [/^\+(\d+) 个附件$/, '+$1 fichiers']
    ],
    de: [
      [/^最新发布 · (.+) 条$/, 'Neueste Releases · $1'],
      [/^查看完整说明 ↗$/, 'Vollständige Hinweise ↗'],
      [/^未命名版本$/, 'Unbenanntes Release'],
      [/^(.+) · 预发布$/, '$1 · Vorabversion'],
      [/^\+(\d+) 个附件$/, '+$1 Dateien']
    ],
    es: [
      [/^最新发布 · (.+) 条$/, 'Últimas versiones · $1'],
      [/^查看完整说明 ↗$/, 'Ver notas completas ↗'],
      [/^未命名版本$/, 'Versión sin título'],
      [/^(.+) · 预发布$/, '$1 · prelanzamiento'],
      [/^\+(\d+) 个附件$/, '+$1 archivos']
    ],
    ru: [
      [/^最新发布 · (.+) 条$/, 'Последние релизы · $1'],
      [/^查看完整说明 ↗$/, 'Полные примечания ↗'],
      [/^未命名版本$/, 'Релиз без названия'],
      [/^(.+) · 预发布$/, '$1 · предрелиз'],
      [/^\+(\d+) 个附件$/, '+$1 файлов']
    ],
    pt: [
      [/^最新发布 · (.+) 条$/, 'Últimas versões · $1'],
      [/^查看完整说明 ↗$/, 'Ver notas completas ↗'],
      [/^未命名版本$/, 'Versão sem título'],
      [/^(.+) · 预发布$/, '$1 · pré-lançamento'],
      [/^\+(\d+) 个附件$/, '+$1 arquivos']
    ]
  };
  Object.keys(RELEASE_PATTERNS).forEach(function (code) {
    PATTERNS[code] = (PATTERNS[code] || []).concat(RELEASE_PATTERNS[code]);
  });

  /* 预览图提示与 Release 链接 */
  var PREVIEW_PATTERNS = {
    en: [
      [/^运行截图 · 点击放大$/, 'Live screenshot · click to enlarge'],
      [/^预览图 · 点击放大$/, 'Preview · click to enlarge'],
      [/^查看完整说明 ↗$/, 'View full notes ↗']
    ],
    'zh-TW': [
      [/^运行截图 · 点击放大$/, '執行截圖 · 點擊放大'],
      [/^预览图 · 点击放大$/, '預覽圖 · 點擊放大'],
      [/^查看完整说明 ↗$/, '查看完整說明 ↗']
    ],
    ja: [
      [/^运行截图 · 点击放大$/, '実行スクリーンショット · クリックで拡大'],
      [/^预览图 · 点击放大$/, 'プレビュー · クリックで拡大'],
      [/^查看完整说明 ↗$/, '完全な説明を見る ↗']
    ],
    ko: [
      [/^运行截图 · 点击放大$/, '실행 스크린샷 · 클릭하여 확대'],
      [/^预览图 · 点击放大$/, '미리보기 · 클릭하여 확대'],
      [/^查看完整说明 ↗$/, '전체 설명 보기 ↗']
    ],
    fr: [
      [/^运行截图 · 点击放大$/, 'Capture en ligne · cliquer pour agrandir'],
      [/^预览图 · 点击放大$/, 'Aperçu · cliquer pour agrandir'],
      [/^查看完整说明 ↗$/, 'Voir les notes complètes ↗']
    ],
    de: [
      [/^运行截图 · 点击放大$/, 'Live-Screenshot · zum Vergrößern klicken'],
      [/^预览图 · 点击放大$/, 'Vorschau · zum Vergrößern klicken'],
      [/^查看完整说明 ↗$/, 'Vollständige Hinweise ↗']
    ],
    es: [
      [/^运行截图 · 点击放大$/, 'Captura en vivo · clic para ampliar'],
      [/^预览图 · 点击放大$/, 'Vista previa · clic para ampliar'],
      [/^查看完整说明 ↗$/, 'Ver notas completas ↗']
    ],
    ru: [
      [/^运行截图 · 点击放大$/, 'Скриншот сайта · нажмите для увеличения'],
      [/^预览图 · 点击放大$/, 'Предпросмотр · нажмите для увеличения'],
      [/^查看完整说明 ↗$/, 'Полные примечания ↗']
    ],
    pt: [
      [/^运行截图 · 点击放大$/, 'Captura ao vivo · clique para ampliar'],
      [/^预览图 · 点击放大$/, 'Pré-visualização · clique para ampliar'],
      [/^查看完整说明 ↗$/, 'Ver notas completas ↗']
    ]
  };
  Object.keys(PREVIEW_PATTERNS).forEach(function (code) {
    PATTERNS[code] = (PATTERNS[code] || []).concat(PREVIEW_PATTERNS[code]);
  });

  /* Token 配置说明与测试按钮（全部 10 种语言） */
  var TOKEN_TEXT = {
    en: {
      '配置说明': 'Setup guide',
      '点上面的「去创建一个 token」，Classic 或 Fine-grained 都行。': 'Click "Create a token" above; Classic or Fine-grained both work.',
      'Classic 不用勾 scope；Fine-grained 选 Public repositories (read-only)，Permissions 不用加。': 'Classic needs no scopes; for Fine-grained choose Public repositories (read-only) and add no permissions.',
      '生成后复制 ghp_ 或 github_pat_ 开头的字符串，粘贴到上面的输入框并保存。': 'Copy the generated ghp_ or github_pat_ string, paste it into the field above and save.',
      '保存后左下角显示核心 5000 次/小时即生效；token 只存本机，过期时间按需选。': 'Once saved, the bottom-left quota shows 5,000 core calls/hour. The token stays on this device; pick an expiry that suits you.',
      'gho_ 开头的是 gh CLI 的 token，这里不接收；出现 401/403 多半是 token 失效或尚未生效。': 'gho_ tokens from the gh CLI are not accepted here; 401/403 usually means the token is invalid or not active yet.',
      '测试 Token': 'Test token',
      '测试中…': 'Testing…',
      '有效': 'Valid',
      '无效或已过期（401）': 'Invalid or expired (401)',
      '匿名': 'Anonymous',
      '网络错误': 'Network error'
    },
    'zh-TW': {
      '配置说明': '設定說明',
      '点上面的「去创建一个 token」，Classic 或 Fine-grained 都行。': '點上面的「去建立一個 token」，Classic 或 Fine-grained 都可以。',
      'Classic 不用勾 scope；Fine-grained 选 Public repositories (read-only)，Permissions 不用加。': 'Classic 不用勾 scope；Fine-grained 選 Public repositories (read-only)，Permissions 不用加。',
      '生成后复制 ghp_ 或 github_pat_ 开头的字符串，粘贴到上面的输入框并保存。': '產生後複製 ghp_ 或 github_pat_ 開頭的字串，貼到上面的輸入框並儲存。',
      '保存后左下角显示核心 5000 次/小时即生效；token 只存本机，过期时间按需选。': '儲存後左下角顯示核心 5000 次/小時即生效；token 只存在本機，過期時間依需求選擇。',
      'gho_ 开头的是 gh CLI 的 token，这里不接收；出现 401/403 多半是 token 失效或尚未生效。': 'gho_ 開頭的是 gh CLI 的 token，這裡不收；出現 401/403 多半是 token 失效或尚未生效。',
      '测试 Token': '測試 Token',
      '测试中…': '測試中…',
      '有效': '有效',
      '无效或已过期（401）': '無效或已過期（401）',
      '匿名': '匿名',
      '网络错误': '網路錯誤'
    },
    ja: {
      '配置说明': '設定ガイド',
      '点上面的「去创建一个 token」，Classic 或 Fine-grained 都行。': '上の「トークンを作成」をクリック。Classic でも Fine-grained でも構いません。',
      'Classic 不用勾 scope；Fine-grained 选 Public repositories (read-only)，Permissions 不用加。': 'Classic は scope 不要。Fine-grained は Public repositories (read-only) を選び、Permissions は追加しません。',
      '生成后复制 ghp_ 或 github_pat_ 开头的字符串，粘贴到上面的输入框并保存。': '生成後、ghp_ または github_pat_ で始まる文字列をコピーし、上の入力欄に貼り付けて保存します。',
      '保存后左下角显示核心 5000 次/小时即生效；token 只存本机，过期时间按需选。': '保存後、左下のクォータがコア 5,000 回/時間になれば有効です。トークンはこの端末にのみ保存され、有効期限は必要に応じて選べます。',
      'gho_ 开头的是 gh CLI 的 token，这里不接收；出现 401/403 多半是 token 失效或尚未生效。': 'gho_ で始まる gh CLI のトークンはここでは使えません。401/403 はトークンの失効か未反映がほとんどです。',
      '测试 Token': 'Token をテスト',
      '测试中…': 'テスト中…',
      '有效': '有効',
      '无效或已过期（401）': '無効または期限切れ（401）',
      '匿名': '匿名',
      '网络错误': 'ネットワークエラー'
    },
    ko: {
      '配置说明': '설정 안내',
      '点上面的「去创建一个 token」，Classic 或 Fine-grained 都行。': '위의 "토큰 만들기"를 클릭하세요. Classic 또는 Fine-grained 모두 가능합니다.',
      'Classic 不用勾 scope；Fine-grained 选 Public repositories (read-only)，Permissions 不用加。': 'Classic은 scope를 선택하지 않습니다. Fine-grained는 Public repositories (read-only)를 선택하고 Permissions는 추가하지 않습니다.',
      '生成后复制 ghp_ 或 github_pat_ 开头的字符串，粘贴到上面的输入框并保存。': '생성 후 ghp_ 또는 github_pat_로 시작하는 문자열을 복사해 위 입력란에 붙여넣고 저장하세요.',
      '保存后左下角显示核心 5000 次/小时即生效；token 只存本机，过期时间按需选。': '저장 후 왼쪽 아래 할당량이 코어 5,000회/시간으로 표시되면 적용된 것입니다. 토큰은 이 기기에만 저장되며 만료 기간은 필요에 맞게 선택하세요.',
      'gho_ 开头的是 gh CLI 的 token，这里不接收；出现 401/403 多半是 token 失效或尚未生效。': 'gho_로 시작하는 gh CLI 토큰은 여기서 사용할 수 없습니다. 401/403은 대부분 토큰 만료 또는 아직 적용되지 않은 경우입니다.',
      '测试 Token': 'Token 테스트',
      '测试中…': '테스트 중…',
      '有效': '유효',
      '无效或已过期（401）': '유효하지 않거나 만료됨 (401)',
      '匿名': '익명',
      '网络错误': '네트워크 오류'
    },
    fr: {
      '配置说明': 'Guide de configuration',
      '点上面的「去创建一个 token」，Classic 或 Fine-grained 都行。': 'Cliquez sur « Create a token » ci-dessus ; Classic ou Fine-grained, les deux fonctionnent.',
      'Classic 不用勾 scope；Fine-grained 选 Public repositories (read-only)，Permissions 不用加。': 'Classic ne demande aucun scope ; pour Fine-grained, choisissez Public repositories (read-only) sans ajouter de permissions.',
      '生成后复制 ghp_ 或 github_pat_ 开头的字符串，粘贴到上面的输入框并保存。': 'Copiez la chaîne ghp_ ou github_pat_ générée, collez-la dans le champ ci-dessus et enregistrez.',
      '保存后左下角显示核心 5000 次/小时即生效；token 只存本机，过期时间按需选。': 'Une fois enregistré, le quota en bas à gauche affiche 5 000 appels cœur/heure. Le jeton reste sur cet appareil ; choisissez l’expiration qui vous convient.',
      'gho_ 开头的是 gh CLI 的 token，这里不接收；出现 401/403 多半是 token 失效或尚未生效。': 'Les jetons gho_ du CLI gh ne sont pas acceptés ici ; 401/403 signifie généralement un jeton invalide ou pas encore actif.',
      '测试 Token': 'Tester le token',
      '测试中…': 'Test en cours…',
      '有效': 'Valide',
      '无效或已过期（401）': 'Invalide ou expiré (401)',
      '匿名': 'Anonyme',
      '网络错误': 'Erreur réseau'
    },
    de: {
      '配置说明': 'Einrichtungshilfe',
      '点上面的「去创建一个 token」，Classic 或 Fine-grained 都行。': 'Klicke oben auf „Create a token“; Classic oder Fine-grained funktionieren beide.',
      'Classic 不用勾 scope；Fine-grained 选 Public repositories (read-only)，Permissions 不用加。': 'Classic braucht keine Scopes; bei Fine-grained „Public repositories (read-only)“ wählen und keine Permissions hinzufügen.',
      '生成后复制 ghp_ 或 github_pat_ 开头的字符串，粘贴到上面的输入框并保存。': 'Kopiere die erzeugte Zeichenfolge (ghp_ oder github_pat_), füge sie oben ein und speichere.',
      '保存后左下角显示核心 5000 次/小时即生效；token 只存本机，过期时间按需选。': 'Nach dem Speichern zeigt das Kontingent unten links 5.000 Core-Aufrufe/Stunde. Der Token bleibt auf diesem Gerät; wähle eine passende Gültigkeit.',
      'gho_ 开头的是 gh CLI 的 token，这里不接收；出现 401/403 多半是 token 失效或尚未生效。': 'gho_-Tokens der gh-CLI werden hier nicht akzeptiert; 401/403 bedeutet meist, dass der Token ungültig oder noch nicht aktiv ist.',
      '测试 Token': 'Token testen',
      '测试中…': 'Wird getestet…',
      '有效': 'Gültig',
      '无效或已过期（401）': 'Ungültig oder abgelaufen (401)',
      '匿名': 'Anonym',
      '网络错误': 'Netzwerkfehler'
    },
    es: {
      '配置说明': 'Guía de configuración',
      '点上面的「去创建一个 token」，Classic 或 Fine-grained 都行。': 'Haz clic en «Create a token» arriba; sirven tanto Classic como Fine-grained.',
      'Classic 不用勾 scope；Fine-grained 选 Public repositories (read-only)，Permissions 不用加。': 'Classic no necesita scopes; en Fine-grained elige Public repositories (read-only) y no añadas permisos.',
      '生成后复制 ghp_ 或 github_pat_ 开头的字符串，粘贴到上面的输入框并保存。': 'Copia la cadena ghp_ o github_pat_ generada, pégala en el campo de arriba y guarda.',
      '保存后左下角显示核心 5000 次/小时即生效；token 只存本机，过期时间按需选。': 'Una vez guardado, la cuota abajo a la izquierda muestra 5.000 llamadas core/hora. El token se queda en este dispositivo; elige la caducidad que prefieras.',
      'gho_ 开头的是 gh CLI 的 token，这里不接收；出现 401/403 多半是 token 失效或尚未生效。': 'Los tokens gho_ del CLI gh no se aceptan aquí; 401/403 suele significar token inválido o aún no activo.',
      '测试 Token': 'Probar token',
      '测试中…': 'Probando…',
      '有效': 'Válido',
      '无效或已过期（401）': 'Inválido o caducado (401)',
      '匿名': 'Anónimo',
      '网络错误': 'Error de red'
    },
    ru: {
      '配置说明': 'Инструкция по настройке',
      '点上面的「去创建一个 token」，Classic 或 Fine-grained 都行。': 'Нажмите «Create a token» выше; подойдёт Classic или Fine-grained.',
      'Classic 不用勾 scope；Fine-grained 选 Public repositories (read-only)，Permissions 不用加。': 'Classic — без scope; для Fine-grained выберите Public repositories (read-only) и не добавляйте permissions.',
      '生成后复制 ghp_ 或 github_pat_ 开头的字符串，粘贴到上面的输入框并保存。': 'Скопируйте строку, начинающуюся с ghp_ или github_pat_, вставьте в поле выше и сохраните.',
      '保存后左下角显示核心 5000 次/小时即生效；token 只存本机，过期时间按需选。': 'После сохранения внизу слева будет 5 000 core-запросов/час. Токен хранится только на этом устройстве; срок действия выберите по необходимости.',
      'gho_ 开头的是 gh CLI 的 token，这里不接收；出现 401/403 多半是 token 失效或尚未生效。': 'Токены gho_ из gh CLI здесь не принимаются; 401/403 обычно означает, что токен недействителен или ещё не активен.',
      '测试 Token': 'Проверить токен',
      '测试中…': 'Проверка…',
      '有效': 'Действителен',
      '无效或已过期（401）': 'Недействителен или истёк (401)',
      '匿名': 'Анонимно',
      '网络错误': 'Ошибка сети'
    },
    pt: {
      '配置说明': 'Guia de configuração',
      '点上面的「去创建一个 token」，Classic 或 Fine-grained 都行。': 'Clique em "Create a token" acima; Classic ou Fine-grained funcionam.',
      'Classic 不用勾 scope；Fine-grained 选 Public repositories (read-only)，Permissions 不用加。': 'Classic não precisa de escopos; no Fine-grained escolha Public repositories (read-only) e não adicione permissões.',
      '生成后复制 ghp_ 或 github_pat_ 开头的字符串，粘贴到上面的输入框并保存。': 'Copie a string gerada (ghp_ ou github_pat_), cole no campo acima e salve.',
      '保存后左下角显示核心 5000 次/小时即生效；token 只存本机，过期时间按需选。': 'Depois de salvar, a cota no canto inferior esquerdo mostra 5.000 chamadas core/hora. O token fica neste dispositivo; escolha a validade que preferir.',
      'gho_ 开头的是 gh CLI 的 token，这里不接收；出现 401/403 多半是 token 失效或尚未生效。': 'Tokens gho_ da CLI gh não são aceitos aqui; 401/403 geralmente significa token inválido ou ainda não ativo.',
      '测试 Token': 'Testar token',
      '测试中…': 'Testando…',
      '有效': 'Válido',
      '无效或已过期（401）': 'Inválido ou expirado (401)',
      '匿名': 'Anônimo',
      '网络错误': 'Erro de rede'
    }
  };
  Object.keys(TOKEN_TEXT).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    Object.keys(TOKEN_TEXT[code]).forEach(function (key) { DICT[code][key] = TOKEN_TEXT[code][key]; });
  });

  /* Token 测试结果（带动态数字） */
  var TOKEN_STATUS_PATTERNS = {
    en: [
      [/^匿名 · core (.+) · search (.+)$/, 'Anonymous · core $1 · search $2'],
      [/^有效 · core (.+) · search (.+)$/, 'Valid · core $1 · search $2']
    ],
    'zh-TW': [
      [/^匿名 · core (.+) · search (.+)$/, '匿名 · 核心 $1 · 搜尋 $2'],
      [/^有效 · core (.+) · search (.+)$/, '有效 · 核心 $1 · 搜尋 $2']
    ],
    ja: [
      [/^匿名 · core (.+) · search (.+)$/, '匿名 · コア $1 · 検索 $2'],
      [/^有效 · core (.+) · search (.+)$/, '有効 · コア $1 · 検索 $2']
    ],
    ko: [
      [/^匿名 · core (.+) · search (.+)$/, '익명 · 코어 $1 · 검색 $2'],
      [/^有效 · core (.+) · search (.+)$/, '유효 · 코어 $1 · 검색 $2']
    ],
    fr: [
      [/^匿名 · core (.+) · search (.+)$/, 'Anonyme · cœur $1 · recherche $2'],
      [/^有效 · core (.+) · search (.+)$/, 'Valide · cœur $1 · recherche $2']
    ],
    de: [
      [/^匿名 · core (.+) · search (.+)$/, 'Anonym · Core $1 · Suche $2'],
      [/^有效 · core (.+) · search (.+)$/, 'Gültig · Core $1 · Suche $2']
    ],
    es: [
      [/^匿名 · core (.+) · search (.+)$/, 'Anónimo · core $1 · búsqueda $2'],
      [/^有效 · core (.+) · search (.+)$/, 'Válido · core $1 · búsqueda $2']
    ],
    ru: [
      [/^匿名 · core (.+) · search (.+)$/, 'Анонимно · core $1 · поиск $2'],
      [/^有效 · core (.+) · search (.+)$/, 'Действителен · core $1 · поиск $2']
    ],
    pt: [
      [/^匿名 · core (.+) · search (.+)$/, 'Anônimo · core $1 · busca $2'],
      [/^有效 · core (.+) · search (.+)$/, 'Válido · core $1 · busca $2']
    ]
  };
  Object.keys(TOKEN_STATUS_PATTERNS).forEach(function (code) {
    PATTERNS[code] = (PATTERNS[code] || []).concat(TOKEN_STATUS_PATTERNS[code]);
  });

  /* 相对时间：由 app.js 拼出的动态文案，按语言替换单位 */
  var REL = {
    en: { now: 'Just now', u: { '秒': 's ago', '分钟': ' min ago', '小时': ' hr ago', '天': ' days ago', '个月': ' months ago', '年': ' years ago' } },
    'zh-TW': { now: '剛剛', u: { '秒': ' 秒前', '分钟': ' 分鐘前', '小时': ' 小時前', '天': ' 天前', '个月': ' 個月前', '年': ' 年前' } },
    ja: { now: 'たった今', u: { '秒': '秒前', '分钟': '分前', '小时': '時間前', '天': '日前', '个月': 'か月前', '年': '年前' } },
    ko: { now: '방금 전', u: { '秒': '초 전', '分钟': '분 전', '小时': '시간 전', '天': '일 전', '个月': '개월 전', '年': '년 전' } },
    fr: { now: 'À l’instant', u: { '秒': ' s', '分钟': ' min', '小时': ' h', '天': ' j', '个月': ' mois', '年': ' ans' } },
    de: { now: 'Gerade eben', u: { '秒': ' Sek.', '分钟': ' Min.', '小时': ' Std.', '天': ' Tagen', '个月': ' Monaten', '年': ' Jahren' } },
    es: { now: 'Ahora mismo', u: { '秒': ' s', '分钟': ' min', '小时': ' h', '天': ' d', '个月': ' meses', '年': ' años' } },
    ru: { now: 'Только что', u: { '秒': ' сек. назад', '分钟': ' мин назад', '小时': ' ч назад', '天': ' дн. назад', '个月': ' мес. назад', '年': ' г. назад' } },
    pt: { now: 'Agora mesmo', u: { '秒': ' s', '分钟': ' min', '小时': ' h', '天': ' dias', '个月': ' meses', '年': ' anos' } }
  };

  function relLookup(str) {
    var lang = REL[current];
    if (!lang) return null;
    if (str === '刚刚') return lang.now;
    var m = /^(\d+) (秒|分钟|小时|天|个月|年)前$/.exec(str);
    if (!m) return null;
    var n = m[1], unit = lang.u[m[2]];
    if (!unit) return null;
    var prefix = '';
    if (current === 'fr') prefix = 'il y a ';
    else if (current === 'es') prefix = 'hace ';
    else if (current === 'de') prefix = 'vor ';
    else if (current === 'pt') prefix = 'há ';
    return prefix + n + unit;
  }

  function lookup(str) {
    if (current === 'zh-CN' || !str) return null;
    var rel = relLookup(str);
    if (rel) return rel;
    if (str === '开源宇宙导航') return current === 'zh-TW' ? '開源宇宙導航' : 'GITHUB EXPLORER';
    var d = DICT[current];
    if (d && Object.prototype.hasOwnProperty.call(d, str) && d[str]) return d[str];
    // 目标语言缺词时退回英文，避免半页中文；英文也没有就保留原文
    var en = DICT.en;
    if (current !== 'en' && en && Object.prototype.hasOwnProperty.call(en, str)) return en[str];
    var pats = PATTERNS[current];
    if (pats) {
      for (var i = 0; i < pats.length; i++) {
        if (pats[i][0].test(str)) return str.replace(pats[i][0], pats[i][1]);
      }
    }
    return null;
  }

  function t(str) {
    var out = lookup(String(str || '').trim());
    return out == null ? str : out;
  }

  function skipNode(node) {
    var el = node.parentElement;
    if (!el) return true;
    if (el.closest('code,pre,script,style,#toast,.md-code,.md-body code')) return true;
    return false;
  }

  function translateTextNode(node) {
    if (!node || node.nodeType !== 3) return;
    if (skipNode(node)) return;
    var src;
    if (trackedNodes.has(node)) src = trackedNodes.get(node);
    else { src = node.nodeValue; trackedNodes.set(node, src); }
    var key = src.trim();
    if (!key) return;
    var out = lookup(key);
    if (out == null) {
      // 目标语言没有这条文案时，回退到原文，避免残留上一种语言
      if (node.nodeValue !== src && lookup(node.nodeValue.trim()) == null) node.nodeValue = src;
      return;
    }
    var target = src.replace(key, out);
    if (node.nodeValue !== target) node.nodeValue = target;
  }

  function translateAttrs(el) {
    if (!el || el.nodeType !== 1) return;
    if (el.closest('code,pre,#toast')) return;
    var store = trackedAttrs.get(el) || {};
    for (var i = 0; i < ATTRS.length; i++) {
      var name = ATTRS[i];
      if (!el.hasAttribute(name)) continue;
      var cur = el.getAttribute(name);
      if (store[name] == null) store[name] = cur;
      var src = store[name];
      var key = src.trim();
      if (!key) continue;
      var out = lookup(key);
      if (out == null) {
        if (cur !== src && lookup(cur.trim()) == null) el.setAttribute(name, src);
        continue;
      }
      var target = src.replace(key, out);
      if (cur !== target) el.setAttribute(name, target);
    }
    trackedAttrs.set(el, store);
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { translateTextNode(root); return; }
    if (root.nodeType !== 1) return;
    if (root.matches && root.matches('code,pre,script,style,#toast')) return;
    translateAttrs(root);
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = tw.nextNode())) translateTextNode(n);
    if (root.querySelectorAll) {
      var els = root.querySelectorAll('input,textarea,button,select,a');
      for (var i = 0; i < els.length; i++) translateAttrs(els[i]);
      var all = root.querySelectorAll('*');
      for (var j = 0; j < all.length; j++) {
        var el = all[j];
        for (var k = 0; k < ATTRS.length; k++) {
          if (el.hasAttribute(ATTRS[k])) { translateAttrs(el); break; }
        }
      }
    }
  }

  function restoreAll() {
    // 切回简体时，把此前翻过的节点还原
    if (typeof document === 'undefined') return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) {
      if (trackedNodes.has(n)) {
        var src = trackedNodes.get(n);
        if (n.nodeValue !== src) n.nodeValue = src;
      }
    }
    var els = document.body.querySelectorAll('input,textarea,button,a,select');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], st = trackedAttrs.get(el);
      if (!st) continue;
      for (var k = 0; k < ATTRS.length; k++) {
        if (st[ATTRS[k]] != null) el.setAttribute(ATTRS[k], st[ATTRS[k]]);
      }
    }
  }

  var MISC = {
    en: { 'AI 没能完成这次搜索': 'AI could not finish this search', '正在理解你的需求…': 'Understanding your request…', '改用关键词搜索': 'Use keyword search' },
    'zh-TW': { 'AI 没能完成这次搜索': 'AI 沒能完成這次搜尋', '正在理解你的需求…': '正在理解你的需求…', '改用关键词搜索': '改用關鍵字搜尋' },
    ja: { 'AI 没能完成这次搜索': 'AI は今回の検索を完了できませんでした', '正在理解你的需求…': 'ご要望を理解しています…', '改用关键词搜索': 'キーワード検索に切り替え' },
    ko: { 'AI 没能完成这次搜索': 'AI가 이번 검색을 완료하지 못했습니다', '正在理解你的需求…': '요청을 이해하는 중…', '改用关键词搜索': '키워드 검색으로 전환' },
    fr: { 'AI 没能完成这次搜索': "L'IA n'a pas pu terminer cette recherche", '正在理解你的需求…': 'Compréhension de votre demande…', '改用关键词搜索': 'Utiliser la recherche par mots-clés' },
    de: { 'AI 没能完成这次搜索': 'Die KI konnte diese Suche nicht abschließen', '正在理解你的需求…': 'Ihre Anfrage wird verstanden…', '改用关键词搜索': 'Stichwortsuche verwenden' },
    es: { 'AI 没能完成这次搜索': 'La IA no pudo completar esta búsqueda', '正在理解你的需求…': 'Entendiendo tu solicitud…', '改用关键词搜索': 'Usar búsqueda por palabras clave' },
    ru: { 'AI 没能完成这次搜索': 'ИИ не смог завершить этот поиск', '正在理解你的需求…': 'Понимаю ваш запрос…', '改用关键词搜索': 'Использовать поиск по ключевым словам' },
    pt: { 'AI 没能完成这次搜索': 'A IA não conseguiu concluir esta pesquisa', '正在理解你的需求…': 'Entendendo sua solicitação…', '改用关键词搜索': 'Usar pesquisa por palavras-chave' }
  };
  Object.keys(MISC).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    Object.assign(DICT[code], MISC[code]);
  });

  var SAME_LANG = {
    en: 'This README is already in the current interface language — no translation needed.',
    'zh-TW': '這份 README 已經是目前的介面語言，無需翻譯。',
    ja: 'この README は現在の表示言語のため、翻訳は不要です。',
    ko: '이 README는 이미 현재 인터페이스 언어이므로 번역이 필요 없습니다.',
    fr: "Ce README est déjà dans la langue de l'interface — aucune traduction nécessaire.",
    de: 'Diese README ist bereits in der aktuellen Oberflächensprache – keine Übersetzung nötig.',
    es: 'Este README ya está en el idioma de la interfaz actual; no hace falta traducirlo.',
    ru: 'Этот README уже на текущем языке интерфейса — перевод не нужен.',
    pt: 'Este README já está no idioma atual da interface — não é preciso traduzir.'
  };
  Object.keys(SAME_LANG).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    DICT[code]['这份 README 已经是当前界面语言，无需翻译。'] = SAME_LANG[code];
  });

  var LIVE_LABEL = {
    en: 'Live screenshot · click to zoom',
    'zh-TW': '執行畫面 · 點擊放大',
    ja: '実行画面 · クリックで拡大',
    ko: '실행 화면 · 클릭하여 확대',
    fr: "Capture d'exécution · cliquez pour agrandir",
    de: 'Laufzeitansicht · Klicken zum Vergrößern',
    es: 'Captura en ejecución · haz clic para ampliar',
    ru: 'Скриншот работы · нажмите для увеличения',
    pt: 'Captura em execução · clique para ampliar'
  };
  Object.keys(LIVE_LABEL).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    DICT[code]['运行截图 · 点击放大'] = LIVE_LABEL[code];
  });

  var SEARCH_HISTORY_T = {
    en: 'Search history',
    'zh-TW': '搜尋紀錄',
    ja: '検索履歴',
    ko: '검색 기록',
    fr: 'Historique de recherche',
    de: 'Suchverlauf',
    es: 'Historial de búsqueda',
    ru: 'История поиска',
    pt: 'Histórico de pesquisa'
  };
  Object.keys(SEARCH_HISTORY_T).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    DICT[code]['搜索历史'] = SEARCH_HISTORY_T[code];
  });

  var TITLES = {
    'zh-CN': 'USE GITHUB · 开源项目浏览器',
    'zh-TW': 'USE GITHUB · 開源專案瀏覽器',
    en: 'USE GITHUB · Open-source project explorer',
    ja: 'USE GITHUB · オープンソースプロジェクトブラウザ',
    ko: 'USE GITHUB · 오픈소스 프로젝트 브라우저',
    fr: 'USE GITHUB · Explorateur de projets open source',
    de: 'USE GITHUB · Open-Source-Projektbrowser',
    es: 'USE GITHUB · Explorador de proyectos de código abierto',
    ru: 'USE GITHUB · Браузер проектов с открытым исходным кодом',
    pt: 'USE GITHUB · Navegador de projetos de código aberto'
  };

  function applyAll() {
    if (current === 'zh-CN') { restoreAll(); return; }
    applying = true;
    try { walk(document.body); } finally { applying = false; }
  }

  function htmlLang(code) {
    if (code === 'zh-TW') return 'zh-Hant';
    if (code === 'pt') return 'pt-BR';
    return code;
  }

  function setLang(code, silent) {
    var valid = LANGS.some(function (l) { return l.code === code; });
    if (!valid) code = 'zh-CN';
    var prev = current;
    current = code;
    try { localStorage.setItem(STORE_KEY, code); } catch (e) {}
    document.documentElement.setAttribute('lang', htmlLang(code));
    document.title = TITLES[code] || TITLES['zh-CN'];
    if (prev !== code) applyAll();
    document.querySelectorAll('#langSelect').forEach(function (sel) { if (sel.value !== code) sel.value = code; });
    var authSel = document.getElementById('authLang');
    if (authSel && authSel.value !== code) authSel.value = code;
    syncLangLabels();
    if (!silent) {
      try { document.dispatchEvent(new CustomEvent('ug:lang', { detail: { lang: code } })); } catch (e) {}
    }
  }

  function syncLangLabels() {
    var btn = document.getElementById('langBtn');
    var meta = LANGS.filter(function (l) { return l.code === current; })[0] || LANGS[0];
    if (btn) {
      btn.textContent = meta.short;
      btn.setAttribute('title', meta.label);
      btn.setAttribute('aria-label', meta.label);
    }
    var menu = document.getElementById('langMenu');
    if (menu) {
      menu.querySelectorAll('.lang-item').forEach(function (it) {
        var on = it.getAttribute('data-lang') === current;
        it.classList.toggle('on', on);
        it.setAttribute('aria-checked', on ? 'true' : 'false');
      });
    }
    var authSel = document.getElementById('authLang');
    if (authSel) authSel.value = current;
  }

  /* ── 顶栏语言下拉 ── */
  var menuOpen = false;
  function buildLangMenu() {
    var menu = document.getElementById('langMenu');
    if (!menu || menu.dataset.built === '1') return;
    menu.innerHTML = LANGS.map(function (l) {
      return '<button class="lang-item" type="button" role="menuitemradio" data-lang="' + l.code + '" aria-checked="false">' +
        '<span class="lang-native">' + l.label + '</span><small>' + l.short + '</small>' +
        '<svg class="lang-tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>' +
        '</button>';
    }).join('');
    menu.dataset.built = '1';
  }
  function setMenu(open) {
    var menu = document.getElementById('langMenu');
    var btn = document.getElementById('langBtn');
    if (!menu || !btn) return;
    menuOpen = open;
    menu.hidden = !open;
    btn.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function bindLangMenu() {
    buildLangMenu();
    var btn = document.getElementById('langBtn');
    var menu = document.getElementById('langMenu');
    if (!btn || !menu) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      setMenu(!menuOpen);
    });
    menu.addEventListener('click', function (e) {
      var it = e.target.closest('.lang-item');
      if (!it) return;
      setLang(it.getAttribute('data-lang'));
      setMenu(false);
      btn.focus();
    });
    document.addEventListener('click', function (e) {
      if (!menuOpen) return;
      if (!e.target.closest('#langWrap')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuOpen) { setMenu(false); btn.focus(); }
    });
  }

  function nextLang() {
    var idx = LANGS.findIndex(function (l) { return l.code === current; });
    var next = LANGS[(idx + 1) % LANGS.length];
    setLang(next.code);
  }

  var observer = null;
  function startObserver() {
    if (observer || typeof MutationObserver === 'undefined') return;
    observer = new MutationObserver(function (muts) {
      if (applying || current === 'zh-CN') return;
      applying = true;
      try {
        for (var i = 0; i < muts.length; i++) {
          var m = muts[i];
          if (m.type === 'characterData') translateTextNode(m.target);
          else if (m.type === 'attributes') { if (m.target.nodeType === 1) translateAttrs(m.target); }
          else if (m.addedNodes) {
            for (var j = 0; j < m.addedNodes.length; j++) {
              var n = m.addedNodes[j];
              if (n.nodeType === 3) translateTextNode(n);
              else if (n.nodeType === 1) walk(n);
            }
          }
        }
      } finally { applying = false; }
    });
    observer.observe(document.body, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ATTRS
    });
  }

  function fillSelects() {
    var opts = LANGS.map(function (l) {
      return '<option value="' + l.code + '">' + l.label + '</option>';
    }).join('');
    document.querySelectorAll('#langSelect').forEach(function (sel) {
      sel.innerHTML = opts;
      sel.value = current;
    });
    var authSel = document.getElementById('authLang');
    if (authSel) {
      authSel.innerHTML = opts;
      authSel.value = current;
    }
  }

  function init() {
    var saved = 'zh-CN';
    try { saved = localStorage.getItem(STORE_KEY) || 'zh-CN'; } catch (e) {}
    current = LANGS.some(function (l) { return l.code === saved; }) ? saved : 'zh-CN';
    document.documentElement.setAttribute('lang', htmlLang(current));
    document.title = TITLES[current] || TITLES['zh-CN'];
    fillSelects();
    syncLangLabels();
    applyAll();
    startObserver();
    bindLangMenu();

    document.addEventListener('change', function (e) {
      if (!e.target) return;
      if (e.target.id === 'langSelect' || e.target.id === 'authLang') {
        setLang(e.target.value);
      }
    });
  }

  window.I18N = {
    LANGS: LANGS,
    get lang() { return current; },
    t: t,
    setLang: setLang,
    next: nextLang,
    apply: applyAll,
    dict: DICT
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
