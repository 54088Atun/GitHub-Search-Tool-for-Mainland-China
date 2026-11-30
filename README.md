# USE GITHUB · Open-Source Project Browser

<img src="assets/logo.svg" width="76" height="76" alt="USE GITHUB logo">

A GitHub browser that needs no command line and no client install. Open the page and search 400M+ public repositories, browse trending, read READMEs, filter by language, and bookmark projects. Or describe what you want in one sentence and let AI turn it into a query GitHub understands.

Pure front-end, zero dependencies, zero build: no framework, no CDN, just open it.

[English](#english) · [简体中文](#简体中文)

## Preview

![USE GITHUB home](preview.png)

![English interface](preview-language.png)

![Chat Agent](preview-chat.png)

![Mobile home](preview-mobile-home.png)

![Mobile search](preview-mobile-search.png)

![Mobile detail drawer](preview-mobile-drawer.png)

<p align="center"><img src="preview-logo.png" width="480" alt="USE GITHUB logo"></p>

## English

### Quick start

- **Option 1 (recommended)**: double-click `start.bat`. It opens your browser and starts a local server (requires Python).
- **Option 2**: open `index.html` directly. GitHub's API supports CORS and most browsers work; if images or local storage misbehave, use Option 1.
- **Option 3**: serve it from any static server:

```bash
python -m http.server 8787
# then open http://127.0.0.1:8787
```

### What it can do

**Search**

- Search repositories and users by keyword, with GitHub's native syntax: `language:go stars:>1000 pushed:>2025-01-01`
- Four filters: language, sort (best match / stars / forks / recently updated), pushed-date window, and minimum stars
- Infinite scroll up to GitHub's 1,000-result cap; a slow older request can never overwrite newer results
- "I'm feeling lucky" picks a random high-star repository

**AI search**

- Turn on the `AI` button in the top bar or "AI Search" in the sidebar and describe your need in plain language: "a Chinese LLM I can run locally", "a good Vue admin template", "build my own cloud drive"
- The page first converts it into query terms — English keywords, `topic:` filters, excluded words, language, minimum stars, sort order — then searches GitHub. An "AI understanding" bar at the top shows the translation
- Every chip in the bar is clickable: clicking a keyword puts it back in the search box and switches to plain search so you can edit it; clicking `topic:`, an excluded word, language, stars, or sort drops that condition and re-runs the search immediately — no need to re-describe the request
- The same sentence with the same filters reuses the previous understanding for 24 hours without calling the model; if the conditions are too strict it first drops keywords and lowers the star threshold, then loosens stars and language to a single word, so you never get an empty page
- After results arrive, "AI picks" asks the model to choose the 3–5 best matches on the current page and writes the reason on each card

**Chat Agent**

- "Chat Agent" in the sidebar is a separate page where you can talk freely about choices, concepts, or getting started — no keywords needed
- When you ask for recommendations, it returns repository names and the page fetches real data to render **project cards** (preview image, stars, language, last update, description). Cards open the detail drawer; they are not bare links
- When it is unsure, it returns English search terms and a "search on site" button that fills the results page in one click; Chinese suggestions prompt you when no key is configured, and go through AI search when one is
- Answers can be copied or regenerated; three follow-up chips sit below; `Enter` sends, `Shift + Enter` inserts a newline; while generating, the button becomes "Stop" and keeps the partial answer
- Conversations are stored locally; leaving the page or refreshing starts a new one, and older ones live under "History" (up to 60). You can export a conversation as Markdown

**Trending**

- Rising today: repositories created within 24 hours that are gaining attention
- Hot this week: high-star projects created within a week
- All-time hottest: repositories with 50k+ stars
- Switch between the three at the top right of the trending page

> GitHub has no public Trending API; this uses Search API date windows plus star thresholds as an approximation, so it will differ from the official Trending page.

**Detail drawer**

- README rendering: headings, lists, code blocks, tables, quotes, badge rows; relative image paths are rewritten
- AI assistant: a dedicated tab with a sectioned summary under 500 characters (streaming, copyable, re-runnable) and a project Q&A box (streaming) that can answer follow-ups from the full README and repository data
- Project preview image: a banner at the top of every card and a large image at the top of the drawer, both from GitHub's auto-generated repository preview; click to zoom, and README images are clickable too
- README auto-translation into Chinese: starts in the background when a project opens, replacing paragraphs one by one; switches automatically when done (unless you are already reading the original), can switch back at any time, can be cancelled mid-way and resumed
- Repository URL and clone command are one-click copyable from the header and the "About" tab
- Language breakdown bar, star / fork / watcher / issue counts
- Top contributors, latest releases (Markdown notes + downloadable assets with sizes)
- Favorites and recent history, stored only in your browser

**Experience**

- Dark / light / follow-system themes
- 10 interface languages: 简体中文 / 繁體中文 / English / 日本語 / 한국어 / Français / Deutsch / Español / Русский / Português (switch from the top bar; the choice is remembered)
- Card and list views; narrow screens switch to list automatically
- Keyboard: `/` or `Ctrl/Cmd + K` focuses search, `Esc` closes the drawer
- Local cache: search results 10 minutes, README 15 minutes, so paging and going back are almost instant

**Mobile browser**

- Below 720px the desktop sidebar is replaced by a brand bar, a full-width search row, and a six-item bottom dock (Explore / Trending / Chat / Saved / Recent / Settings)
- Results are a compact three-column work wall: 16:9 live screenshots, two-line titles and descriptions, star count only, so more projects fit on one screen; category chips, quick searches, and result filters scroll horizontally instead of squeezing into a grid
- The detail drawer opens full-screen with a grabber and a 16:9 runtime screenshot; Settings and chat history become bottom sheets with a fixed save button
- Chat keeps the composer above the dock, so the input never scrolls away; the welcome state stays at the top instead of jumping to the bottom
- Search history is capped at 42% of the viewport height, with each row and its delete button kept finger-sized
- `viewport-fit=cover` and safe-area padding handle notched phones; search and settings inputs use 16px text to stop iOS from zooming on focus
- Layout verified at 320, 375, 390 and 430px portrait widths; landscape keeps the compact tablet-style nav and remains usable

### Configuring AI search

AI does not work out of the box; bring your own model endpoint. The page ships no keys and pays no bills. Open Settings → AI Search:

| Field | Description |
| --- | --- |
| Base URL | An OpenAI-compatible base URL, e.g. `https://api.openai.com/v1` |
| API key | The key from your provider |
| Model | Model name, e.g. `gpt-4o-mini`, `deepseek-chat` |

If unsure, click a preset (OpenAI / DeepSeek / Kimi / local Ollama): the URL and model are filled in and only the key is left to paste. Click "Test connection" — a reply means it works.

The protocol is standard `POST {base}/chat/completions`, so any OpenAI-compatible endpoint works: the official API, DeepSeek, Moonshot, SiliconFlow, self-hosted gateways such as one-api / new-api, or a local Ollama (enable CORS with `OLLAMA_ORIGINS=*`).

Notes:

- The key is stored only in `localStorage` and requests go straight from your browser to the provider, with no middle server. It is stored in plain text locally, so clear it on shared machines.
- Turning on the AI button only means "search in natural language"; no AI request is made until you search. One AI search = one model call; "AI picks" adds one more.
- AI only translates your request into search terms; all data still comes from GitHub's official API, so star, language, and update numbers are real.

### README auto-translation

With AI configured, opening any project translates its README into Chinese in the background, using the same endpoint with a different prompt:

- Only natural language is translated; Markdown structure is preserved. Code blocks, inline code, commands, URLs, images, and badges are left alone, and project/framework names stay in English
- The translation bar sits at the top of the README and shows state at a glance: translating (with "paragraph 3/8") → viewing the Chinese version. Toggle "translation / original" at any time, even mid-way
- **Shown as it goes**: each finished paragraph is replaced immediately; paragraphs not yet translated stay in English and fill in from top to bottom, so you can read the beginning while the rest is still working
- **Switches automatically when finished**, but only if you have not scrolled down. If you are already reading the English original it just lights up the button and does not yank you to the top; your scroll position is preserved during translation
- **Paragraph by paragraph, the whole document**: the README is split by lines into 1,800-character chunks (code fences are never split) and each chunk is one request, so long documents are translated to the end
- Three tiers per paragraph (1,800 → 1,100 → 700 characters, with the output limit narrowed too): an empty response, a response cut off by the output limit, or an obviously partial translation triggers a retry at a lower tier. A paragraph that still fails stays in English and is counted in "N paragraphs kept in English"; "retry failed paragraphs" re-runs only those
- "Retranslate" ignores the cache and starts over, useful after changing models or when the result feels wrong
- **Stoppable**: "Cancel" aborts the current chunk and keeps finished paragraphs, showing "cancelled, 7 paragraphs left"; "Continue" resumes from where it stopped instead of starting over
- Very long documents translate the first 20,000 characters, which covers almost every README; if truncated, the bar says "only the first 20,000 characters were translated"
- Translations are cached by repository + README content hash for 7 days (up to 30 entries), so the second visit is instant and costs no tokens
- A long README takes a few seconds per paragraph; 10 paragraphs usually take tens of seconds. A single chunk times out after 60 seconds and shows the reason and a retry button

To disable auto-translation, turn off "translate README automatically when opening a project" under Settings → AI Search; after that the translation request is sent only when you click "Translate". Without a key the bar shows "Configure".

### AI assistant (summary + Q&A)

The detail view has a dedicated "AI assistant" tab in the menu, not a small card above the README. It has two parts:

**Project summary**: reads repository metadata (description, languages, stars, topics, license, created/updated time, contributors, recent releases) plus the full README (up to 18,000 characters) and produces a compact sectioned summary with a **hard limit of 500 characters**:

- **What it is**: what problem it solves and which category it belongs to
- **Core features**: the 2–4 most useful ones, with commands copied verbatim
- **How to use**: the shortest path from zero to running
- **Stack and structure**: main language, key dependencies, platform requirements
- **Who it is for / caveats**: use cases, barriers, limits, license, maintenance status

Details:

- **Streaming**: it starts typing as soon as you open the tab, so you can read while it generates
- Generated only when you enter the tab, never hidden inside opening a project
- The prompt hard-codes "no more than 500 Chinese characters"; the front end also truncates at a sentence boundary if it overruns, marking the header "truncated at 500 characters"
- "Regenerate" ignores the cache; cached by repository + description + README content hash for 7 days (up to 20 entries), so a second visit shows "local cache" with zero requests
- "Copy" copies the whole summary
- If the model returns nothing or errors, the card shows the reason and a retry button without affecting other tabs

**Ask AI (project Q&A)**: the bottom of the tab has an input box for follow-up questions about the project.

- **Streaming**: the answer grows in the bubble as it arrives
- Every question sends repository metadata, language breakdown, top contributors, recent releases, and the full README (up to 16,000 characters), so it can answer "how do I install it", "can I use it commercially", or "how do I configure this option"
- Multi-turn, carrying the last 10 messages; if the material does not contain the answer it says "not mentioned in the README" instead of making it up
- Four quick questions (how to install / is it beginner-friendly / can I use it commercially / what are the core features) ask with one click
- `Enter` sends, `Shift + Enter` inserts a newline; "reading project material…" is shown while waiting for the first token
- One question at a time; switching tabs and coming back keeps the conversation and the streaming answer alive (it reconnects automatically)
- Answers render Markdown (lists, code blocks)
- If the gateway does not support SSE (returns a single JSON body), it degrades automatically; the result is the same but without the typing effect

### Chat Agent (sidebar)

The second entry in the sidebar is "Chat Agent". It is not the same as the AI assistant in the detail drawer: that one reads a single repository, this one can start from nothing.

- The empty state suggests three prompts (projects worth reading the source of / runtime choices / help me build a search query); click one to send
- The title and the "History / Export / Clear / AI settings" actions are sticky: they collapse while you read a long answer and come back when you scroll up
- Cards appear only when your message clearly asks for **recommendations / projects** ("recommend", "find me some", "what is worth reading", "anything like X"). The model first writes two or three sentences of reasoning and ends with a machine-readable `[REPOS]owner/repo|owner/repo[/REPOS]`; the front end hides the tag, fetches `GET /repos/{owner}/{repo}` for those names, and draws cards with **real data** — the UI never shows model-invented star counts
- Questions about concepts, choices, or usage, and small talk, never produce cards; repositories mentioned in the text appear only as clickable names. Two safeguards: the prompt only allows the tag when recommending, and the front end checks your intent, so an extra tag never forces cards
- Cards show GitHub's generated preview image, `owner/repo`, description, stars, primary language, and last update; clicking a card or pressing Enter opens the detail drawer, the same one used by search results
- A misspelled repository is not drawn: if the fetch fails it is listed under "not found: xxx (the name may be wrong)" without taking up card space
- In a recommendation context, a backticked `owner/repo` in the text is promoted to a card even if the model forgot the `[REPOS]` tag
- When unsure, it uses `[SEARCH]english keywords[/SEARCH]` to render a "search for …" button; English keywords search directly, Chinese keywords go through AI search when a key is configured, and without a key the words are put in the search box with a hint to use English (GitHub search does not understand Chinese)
- While generating, the send button becomes "Stop"; clicking it stops the stream, keeps the received text, and marks it "(generation stopped)"
- Every answer has "Copy" and "Regenerate"; after it finishes, three follow-up chips appear, rotating by turn
- Conversations are stored locally; **leaving the page or refreshing and coming back starts a new conversation**, and the previous one is archived into "History" without being cut off mid-way
- "History" lists the last 60 conversations: the title is the first 34 characters of your question, with time, turns, and message count; clicking one restores it completely (cards, quotes, context). Single conversations can be deleted; "Clear all history" requires two clicks
- Old single-conversation data (`ug:chat`) is migrated automatically into the first history entry
- History stores only text and repository names, never keys; "Export" downloads the current conversation as Markdown
- Without a key it shows a hint and opens "AI settings" automatically
- Generation uses SSE streaming; if the gateway returns a single JSON body it degrades automatically

### Project preview images

Cards and the detail header prefer a live screenshot of the project's homepage (captured by thum.io; the homepage URL is sent to that service). When there is no homepage, or the screenshot fails, it falls back to GitHub's auto-generated repository card:

- A 104px banner at the top of each card, slightly zooming on hover
- A 16:9 hero at the top of the drawer (about 210px on desktop, full-width on mobile); the cursor becomes a magnifier and clicking opens the original (README images open the same way)
- The viewer shows the original image; click anywhere or press `Esc` to close
- If both the live screenshot and the GitHub preview fail (no network, or a repository too new to have one), there is no broken image: a gradient placeholder shows `owner/repo`

### Languages

- Ten interface languages: 简体中文, 繁體中文, English, 日本語, 한국어, Français, Deutsch, Español, Русский and Português. Switch from the language dropdown in the top bar or Settings → Language; the choice is remembered.
- The language layer only touches interface copy — menus, buttons, hints, dialogs and settings. Repository names, descriptions, READMEs and chat messages always stay in their original language.
- It works by exact-string lookup plus a few number-aware patterns, and a `MutationObserver` re-translates newly rendered nodes, so search results, drawers and streamed AI text pick up the current language as they appear. If a string is missing in one of the added languages, it falls back to English and then to Chinese instead of leaving a broken mix.

### API rate limits

GitHub's anonymous limits are tight:

| Resource | Anonymous | With a token |
| --- | --- | --- |
| Search API | 10 / minute | 30 / minute |
| Other APIs | 60 / hour | 5,000 / hour |

The remaining quota is shown in the bottom-left corner. If you hit "quota exhausted", add a Personal Access Token in Settings:

1. Open https://github.com/settings/tokens/new
2. Any note will do; **select no scopes** (reading public repositories needs no permissions)
3. Copy the `ghp_` string and paste it into Settings

The token is stored only in `localStorage` and is never uploaded. Clearing browser data removes it.

### Project structure

```
USE-GITHUB/
├── index.html              # page shell
├── assets/
│   ├── css/style.css       # visual system (dark/light, responsive)
│   ├── js/
│   │   ├── app.js          # state machine, GitHub API, AI search, rendering, cache
│   │   ├── langs.js        # UI dictionaries for ja / ko / fr / de / es / ru / pt
│   │   ├── i18n.js         # 10 interface languages, dropdown, live re-translation
│   │   └── markdown.js     # MiniMark: safe README rendering
│   ├── logo.svg            # primary mark: star core + orbit (large sizes)
│   ├── logo-mark.svg       # compact mark for the 36px sidebar
│   └── favicon.svg         # browser tab icon (simplified 16px)
├── preview.png             # home screen
├── preview-chat.png        # Chat Agent screen
├── preview-language.png    # English interface
├── preview-logo.png        # logo showcase (sizes / light and dark)
├── preview-mobile-home.png # mobile home
├── preview-mobile-search.png
├── preview-mobile-drawer.png
├── preview-mobile-chat.png
├── preview-mobile-settings.png
├── start.bat               # one-click local server
└── README.md
```

### Implementation notes

- **No dependencies**: no Vue/React, no marked.js, no AI SDK — everything is hand-written. You can open the UI offline; the cost is that feature scope is under our control.
- **Layered cache**: search 10 min, trending 5 min, repository details 10 min, README 15 min, languages 30 min; above 60 entries the oldest are evicted so localStorage does not overflow.
- **Request races**: if a request is still in flight, a new search is not dropped; it waits at the end of the queue and fires as soon as the previous one finishes, so quickly changing keywords never mixes results.
- **AI output fallback**: the model's JSON is stripped of code fences, trimmed to the outermost braces, and retried after removing trailing commas; language names go through a whitelist, `topic:` keeps only lowercase letters, digits, and hyphens, excluded words lose special characters, and star ranges and sort order are clamped to valid values, so a hallucinating model cannot break the query.
- **AI understanding cache**: the same sentence with the same language/star preferences reuses the previous query terms for 24 hours (up to 20 entries), so repeat searches cost no tokens.
- **Translation chunking**: the README is split by lines into 1,800-character chunks without breaking code fences; each chunk has three tiers (1,800/1,100/700). Empty responses, `finish_reason=length`, and translations clearly shorter than the source all count as failures and retry at a lower tier. Failed chunks keep the original and can be retried. Model-added outer ``` fences are stripped, and the translation goes through the same MiniMark renderer as the original, so XSS protection is unchanged.
- **Cancellable**: an `AbortController` is passed all the way to `fetch`; "Cancel" aborts the current chunk's connection. Finished chunks stay in memory and on the page, and "Continue" only requests the missing ones.
- **Incremental rendering**: after each chunk the whole document is reassembled (translated parts in Chinese, untranslated in English) and swapped into `.md`. The top-most block in the viewport is recorded before the swap and restored afterwards, so reading while translating never jumps.
- **Summary and Q&A are separate**: three prompt sets (summary, Q&A, translation) with separate cache keys (`ug:sum2:` for summaries, `ug:tr:` for translations). The summary reads the first 18,000 characters of the README and compresses them to 500 characters; Q&A sends 16,000 characters of material plus the last 10 messages each time, so answers are specific but every question is a request.
- **Streaming**: summary and Q&A use `stream: true` and parse SSE manually (line-by-line `data:`, handling `[DONE]` and heartbeats), re-rendering every 160 ms; a mid-stream disconnect keeps the received part. If the gateway returns something other than `text/event-stream`, it reads a single JSON body instead without losing features.
- **Preview images**: `opengraph.githubassets.com/1/{owner}/{repo}` provides GitHub's generated image; `loading="lazy"` defers loading and a failure hides the image to reveal the gradient placeholder, never a broken image.
- **Recommendation cards do not trust the model**: Chat Agent only supplies repository names; stars, language, description, and update time are fetched from GitHub. A wrong name returns nothing instead of fake data. `Promise.all` fetches in parallel and failures are listed separately as "not found".
- **Stopping keeps the partial answer**: after `AbortController` aborts the request, `aiChatStream` returns the text received so far, and the front end stores it with "(generation stopped)" instead of an error or an empty answer.
- **XSS protection**: README code blocks are extracted first, then the remaining HTML is stripped and Markdown parsed; only tags generated by the renderer are emitted. Repository descriptions, topics, and release bodies are escaped. AI output is rendered as plain text.
- **Image rewriting**: `./assets/x.png` in a README becomes `raw.githubusercontent.com/{repo}/{branch}/assets/x.png`; images that fail to load are hidden rather than left broken.
- **Failure handling**: exhausted quota, no network, missing README, empty repository, no AI key, invalid key, and model timeouts each have their own message and recovery path, so the page never goes blank. If AI fails, one click switches to keyword search.

### Known limitations

- GitHub Search API returns at most 1,000 results per query; that is an API limit, not a page limit.
- Some READMEs exceed 1 MB and the API refuses them; the drawer then reports that it could not be read.
- README images are hosted on `raw.githubusercontent.com` and may load poorly from mainland China.
- Preview images come from `opengraph.githubassets.com` and can also be blocked; blocked cards show only the gradient placeholder and still open the detail drawer.
- One AI summary request: up to 18,000 characters in, compressed to 500 characters out (`max_tokens` 1,000 as a backstop); Q&A resends 16,000 characters per question, so a long document can cost tens of thousands of tokens per question — watch the frequency when paying per token.
- Only public repositories are visible; private ones need a token with `repo` scope, and this page is designed around public data.
- AI search quality depends on the model you connect; a small model may translate the request poorly. Reading the "AI understanding" bar and removing wrong conditions is faster.
- README translation covers the first 20,000 characters; anything beyond stays in English.
- Chat Agent recommendation cards make extra `GET /repos/*` calls (core quota, 60/hour anonymous); four recommendations cost four calls. With a token this is negligible. A renamed repository can mismatch the name the model wrote, so the card shows GitHub's current official name.
- Chat Agent keeps the last 40 messages per conversation and up to 60 conversations; clearing browser data removes them. Long conversations truncate context (last 16 messages per turn, 2,000 characters each).
- Translation and AI search share one quota: a 9,000-character README is about 5 requests, 20,000 characters about 11 (cache hits excluded). Watch "Retranslate" and "retry failed paragraphs" when paying per token.
- AI requests go directly from your browser; if a provider disallows CORS (some self-hosted gateways do by default), you get a network error. Use a gateway that allows CORS.

### Data sources

Repositories, users, READMEs, and releases all come from GitHub REST API v3 public endpoints; the AI part only turns search intent into query terms and produces no repository data. The page does not store or report anything remotely.

---

## 简体中文

一个不用命令行、不用装客户端的 GitHub 浏览器。打开网页就能检索全站 4 亿+ 公开仓库，看趋势榜、读 README、按语言筛选、收藏项目；也可以直接用一句中文描述你要什么，让 AI 把它翻译成 GitHub 认得懂的检索条件。

纯前端实现，零依赖、零构建：不引入任何框架或 CDN，双击即可运行。

### 快速开始

**方式一（推荐）**：双击 `start.bat`，会自动打开浏览器并启动本地服务（需要本机有 Python）。

**方式二**：直接双击 `index.html`。GitHub 接口支持跨域，大多数浏览器能直接跑；如果图片或本地存储异常，改用方式一。

**方式三**：任意静态服务器，例如：

```bash
python -m http.server 8787
# 然后访问 http://127.0.0.1:8787
```

### 能做什么

**检索**

- 关键词搜索仓库 / 用户，支持 GitHub 原生语法：`language:go stars:>1000 pushed:>2025-01-01`
- 语言、排序（最佳匹配 / 星标 / Fork / 更新时间）、更新时间窗、星标门槛四维筛选
- 无限滚动，最多翻到 GitHub 允许的 1000 条结果；连续换词时旧请求不会把新结果覆盖掉
- 搜索历史：点搜索框就能看到最近搜过的 12 条查询，点一条直接重搜；支持单条删除和一键清空，数据只存在本机浏览器
- 「手气不错」随机抽一个高星仓库

**AI 搜索**

- 顶栏的 `AI` 按钮或侧栏「AI 搜索」开启后，直接用中文说需求：「能本地部署的中文大模型」「好用的 Vue 后台模板」「自己搭一个网盘」
- 页面会先把它转成检索条件——英文关键词、`topic:` 主题、要排除的词、语言、最低星标、排序方式——再拿条件去搜 GitHub，顶部一条「AI 理解条」把结果摊开给你看
- 理解条上的每个条件都是可以点的：点关键词会把它填回搜索框、切回普通搜索让你自己改；点 `topic:`、排除词、语言、星标、排序则是直接摘掉这一条并立刻重搜，不用重新描述一遍需求
- 同一句话在同样筛选条件下搜第二次，直接复用上次的理解结果，不再调模型；条件太苛刻时先砍关键词、降星标试一次，还不行就放开星标和语言只留一个词再试，不会给你一张空白页
- 结果出来后可以点「AI 精选」，让模型从当前一页里挑出最对口的 3~5 个，并在卡片上写明推荐理由

**Chat Agent**

- 侧栏「Chat Agent」是单独一页，跟站内助手自由聊：问选型、问概念、问怎么上手，不用先想关键词
- 说「推荐几个……」时，它会把仓库名交回来，页面拿真实数据生成**项目卡片**（预览图、星标、语言、更新时间、简介），点卡片直接进详情抽屉，不是一堆光秃秃的文字链接
- 不确定具体仓库时，它给一句英文搜索词并生成「去站内搜」按钮，一键把结果页铺出来；中文建议在没配 Key 时会给提示，配了 Key 就直接走 AI 搜索
- 回答支持复制、重新回答；底部给三颗「接着问」；`Enter` 发送、`Shift + Enter` 换行，生成中按钮变「停止」，停下会保留已经冒出来的半截内容
- 对话存在本机，离开或刷新就开新的一段，旧的在「历史对话」里（最多 60 段）；可以导出成 Markdown

**趋势**

- 今日新星：24 小时内创建、快速获得关注的仓库
- 本周热门：一周内创建的高星项目
- 历史最热：全站 50k+ 星标的顶级仓库
- 进入趋势页后右上角有「今日新星 / 本周热门 / 历史最热」切换，随时换榜

> GitHub 没有公开的 Trending API，这里用 Search API 的时间窗 + 星标条件做近似，与官方 Trending 会有差异。

**详情抽屉**

- README 渲染：标题、列表、代码块、表格、引用、徽章行、相对路径图片自动重写
- AI 助手：详情页菜单栏里单独一页，上半是 500 字以内的分节总结（流式逐字输出、可复制、可重跑），下半是项目问答框（流式回答），能基于 README 全文和仓库信息连续追问
- 项目预览图：卡片和详情页顶部优先显示项目主页的在线运行截图（由 thum.io 抓取，主页地址会发给该服务），没有主页或截图失败时回退到 GitHub 自动生成的仓库卡；点一下放大看原图，README 正文里的图同样能点开
- README 自动翻译：打开项目就在后台逐段把正文翻成当前界面语言，翻好一段显示一段，翻完整篇自动切换（你已在读原文就只点亮按钮），随时能切回原文，翻到一半能点「取消」，没翻完的段可一键继续补
- 头部和「概览」里的仓库地址都能一键复制，克隆命令同样
- 语言构成条形图、star / fork / watcher / issue 计数
- Top 贡献者、最新 Releases（正文 Markdown 渲染 + 附件下载与大小）
- 收藏、最近浏览与搜索历史，数据只存在本机浏览器

**体验**

- 深色 / 浅色 / 跟随系统三档主题
- 10 种界面语言：简体中文 / 繁體中文 / English / 日本語 / 한국어 / Français / Deutsch / Español / Русский / Português（顶栏切换，记在本机）
- 卡片 / 列表两种视图，窄屏自动切列表
- 键盘：`/` 或 `Ctrl/Cmd + K` 聚焦搜索，`Esc` 关闭抽屉
- 本地缓存搜索结果 10 分钟、README 15 分钟，翻页和回退几乎零等待

**手机浏览器**

- 720px 以下不再压缩桌面侧栏，改成「品牌顶栏 + 全宽搜索行 + 底部六项 Dock」（探索 / 趋势 / 对话 / 收藏 / 最近 / 设置）
- 结果卡改成三列作品墙：16:9 运行截图、两行标题和简介、只保留星标数，一屏能看到更多作品；分类、快捷词和筛选条改成横向滑动，不再挤成多行小格子
- 详情抽屉全屏上滑，带 grabber 和 16:9 运行截图；设置、历史对话改成底部 Sheet，保存按钮固定在底部
- Chat 输入条固定在 Dock 上方，不随聊天记录滚走；空状态停在顶部，不会一进来就把标题栏滚没
- 搜索历史浮层最高占 42% 屏高，单条记录和删除按钮都按手指点击尺寸留白
- 已处理刘海屏安全区；搜索框和设置输入框统一 16px，避免 iOS 聚焦时自动放大
- 已在 320 / 375 / 390 / 430px 竖屏验证；横屏保留紧凑平板导航，仍可正常使用

### AI 搜索怎么配

AI 不是开箱可用的，得填自己的模型接口——页面不内置任何 Key，也不替谁付账。打开「设置」→「AI 搜索」：

| 字段 | 说明 |
| --- | --- |
| 接口地址 | OpenAI 兼容的 Base URL，例如 `https://api.openai.com/v1` |
| API Key | 服务商给你的那一串 Key |
| 模型 | 模型名，例如 `gpt-4o-mini`、`deepseek-chat` |

不会填的话点下面的预设按钮（OpenAI / DeepSeek / Kimi / 本地 Ollama），地址和模型会自动补好，只剩 Key 要自己粘。填完点「测试连接」，能收到回复就说明通了。

协议是标准的 `POST {base}/chat/completions`，所以任何 OpenAI 兼容接口都能接：官方 API、DeepSeek、Moonshot、硅基流动、one-api / new-api 这类自建中转，或者本机跑的 Ollama（记得给它开跨域，`OLLAMA_ORIGINS=*`）。

几点说明：

- Key 只写在本机 `localStorage`，请求从浏览器直接发给你填的服务商，不经过任何中间服务器。反过来说，它在本机是明文存的，公用电脑上用完记得清。
- AI 按钮开着只代表「用自然语言搜」，不发 AI 请求就没消耗；一次 AI 搜索 = 1 次模型调用，点「AI 精选」再多 1 次。
- AI 只负责把话翻成检索条件，真正的数据仍然来自 GitHub 官方接口，所以星标、语言、更新时间这些数字都是真的。

### README 中文翻译

打开任意项目，只要配好了 AI，README 会在后台自动翻成当前界面语言。翻译用的是同一个接口，只是提示词不同：

- 只翻自然语言，Markdown 结构原样保留；代码块、行内代码、命令、URL、图片、徽章都不翻，项目名和框架名留英文
- 翻译条固定贴在 README 顶部，状态一栏一眼能看：翻译中（带「第 3/8 段」进度）→ 正在看中文译文。想看原文点「看译文 / 看原文」来回切，翻译到一半也能切
- **边翻边显示**：翻好一段立刻替换成中文，还没轮到的段先留英文原文，从上往下顺序补齐。你可以一边读已翻好的开头，一边等后面的段
- **翻完自动切成中文**，但只在你还没往下滚的时候切；已经开始读英文原文的话，它只会把按钮点亮，不把你拽回顶部；翻译过程中你滚动位置会被记住，不会每翻一段就跳回顶部
- **逐段翻译，整篇翻完**：整份 README 按行切成 1800 字符一段（代码围栏绝不切开），每段单独请求一次，长文档也不会只翻前半截
- 每段最多试三档（1800 → 1100 → 700 字符，输出上限同步收窄）：模型返回空、被输出上限截断、或明显只翻了一部分，都会自动降档重来；某一段实在翻不动，就保留这一段英文原文，并在条上标「N 段保留英文原文」，点「补翻失败段」只重跑失败的那几段
- 「重新翻译」会忽略缓存重来一遍，模型换了、觉得翻得不对时用
- **随时能停**：翻译条上的「取消」会中断当前这一段请求，已翻好的段原样保留，条上改成「已取消，还有 7 段没翻」，点「继续翻译」从断掉的地方接着往下翻，不会从头再来一遍
- 超长文档最多翻前 20000 字符，覆盖绝大多数 README；真被截断时条上会写明「只翻了原文前 20000 字符」
- 译文按仓库 + README 内容哈希缓存 7 天、最多 30 份，第二次打开同一个项目是秒出，不花 token
- 长 README 一段几秒，整篇 10 段通常几十秒；单段超时 60 秒，失败会给出原因和「重试」

不想要自动翻译，就在「设置」→「AI 搜索」里把「打开项目时自动把 README 翻译成当前界面语言」关掉，之后手动点「翻译」才发请求。没配 Key 时翻译条显示「去配置」。

### AI 助手（总结 + 问答）

详情页菜单栏里单独有一页「AI 助手」，不是塞在 README 顶上的一条小卡片。这页分两块：

**项目总结**：读仓库元信息（描述、语言构成、星标、topics、许可证、创建/更新时间、贡献者、最近 Releases）加上 README 全文（最多 18,000 字），输出一份紧凑的分节总结，**硬上限 500 字**：

- **这是什么**：项目解决什么问题、属于哪一类
- **核心功能**：最值得用的 2–4 条，命令照抄
- **怎么用**：从零跑起来的最短路径
- **技术栈与结构**：主语言、关键依赖、平台要求
- **适合谁 / 注意**：适用场景、门槛、限制、许可证、维护状态

细节：

- **流式输出**：点进去就开始一个字一个字往外冒，边生成边能读，不用等整段
- 进这一页才生成，不在打开项目时就偷偷发请求
- 提示词里写死「不超过 500 个汉字」，前端再兜一层：真超了就按句末断开截到 500 字，标题栏会标「已按 500 字上限截断」
- 「重新总结」忽略缓存重跑；按仓库 + 描述 + README 内容哈希缓存 7 天、最多 20 份，第二次打开显示「本地缓存」，0 次请求
- 「复制」可以把整篇总结复制走
- 模型返回空或报错，卡片里给原因和「重试」，不影响其他页

**问 AI（项目问答）**：这一页底部有个输入框，可以就这个项目连续追问。

- **流式输出**：提问后回答在气泡里实时生长，先冒字再补完，不是转半天圈一次性蹦出来
- 每次提问都会把仓库元信息、语言构成、主要贡献者、最近 Releases 和 README 全文（最多 16,000 字）一起交给模型，所以能答"怎么安装""License 能不能商用""某个参数怎么配"这类问题
- 支持多轮，回带最近 10 条对话；回答里没有的东西会明确说"README 里没提到"，不编造
- 四个快捷问题（怎么安装跑起来 / 适合新手吗 / 能商用吗 / 核心功能有哪些）点一下直接问
- `Enter` 发送，`Shift + Enter` 换行；等待首字时显示「正在读项目资料…」
- 同一时刻只跑一个问题，回答完才能问下一个；切到别的页再回来，对话记录和正在流式生长的回答都还在（回到这页时自动续上）
- 回答可以正常渲染 Markdown（列表、代码块）
- 网关不支持 SSE（返回的是整包 JSON）时自动降级，效果和流式一致，只是没有逐字过程

### Chat Agent（侧栏对话）

侧栏第二个入口是「Chat Agent」，和详情页里的 AI 助手不是一回事：那一个是读某个仓库，这一个是可以从零聊起。

- 空态给三条示例（推荐值得读源码的项目 / 问运行时选型 / 让它帮你起搜索词），点一下直接发
- 顶部标题和「历史对话 / 导出 / 清空 / AI 设置」是吸顶的：继续往下看长回答时会自动收起来，往上滑一点又滑回来，不用一路滚回顶部找按钮
- 只有你这一句明确在**要推荐 / 找项目**（推荐、帮我找几个、有什么值得读的、有没有类似 X 的……）时才会出卡片：先两三句说明理由，末尾跟一条机器可读的 `[REPOS]owner/repo|owner/repo[/REPOS]`；前端把标签藏起来，再拿这些名字去调 `GET /repos/{owner}/{repo}`，**用真实数据**画卡片——所以主界面永远不会出现模型编出来的星标数
- 问概念、问怎么选、问怎么用、闲聊时一律不出卡片，正文里提到的仓库只显示成可点的名字；双重保险：提示词里限定只在要推荐时写标签，前端再按你这句的意图拦一道，模型多写了标签也不会硬塞卡片
- 卡片显示 GitHub 自动生成的预览图、`owner/repo`、简介、星标、主语言、最后更新；点卡片或按回车直接开详情抽屉，和搜索结果里的卡片是同一套详情
- 名字写错的仓库不会硬画：拉不到就列在「没找到：xxx（名字可能写错了）」里，不占版面
- 推荐语境下，正文里出现反引号包着的 `owner/repo` 而模型漏写 `[REPOS]` 标签，也会补成仓库卡片
- 不确定具体仓库时它会改用 `[SEARCH]english keywords[/SEARCH]`：生成一颗「用「…」去站内搜」的按钮；英文关键词直接搜，中文关键词在配了 Key 时走 AI 搜索转条件，没配 Key 就把词填进搜索框并提示改成英文（GitHub 检索不认中文）
- 生成中发送按钮变「停止」，点了立刻断流，已收到的文字保留并标「（已停止生成）」，不会把半截回答吞掉
- 每条回答下面有「复制」「重新回答」；回答完给三颗「接着问」，按轮次轮换
- 对话记在本机；**每次离开这一页或刷新，再点进来都是一段新对话**，上一段自动归档进「历史对话」，不会断在半截
- 顶部「历史对话」列出最近 60 段：标题取你那句问题的前 34 个字，附时间、轮数、消息条数；点一条就整段恢复（卡片、引用、上下文都在），单条可删，「清空全部历史」要连点两次才真删
- 旧版本的单条对话（`ug:chat`）会自动迁移成第一段历史，不用手动搬
- 历史里只存文字与仓库名，不存 Key；「导出对话」把当前这段下载成 Markdown
- 没配 Key 时先提示，再自动把「AI 设置」打开
- 生成走 SSE 流式；网关回整包 JSON 时自动降级

### 项目预览图

GitHub 给每个公开仓库自动生成一张预览图（`opengraph.githubassets.com`），页面直接用这张：

- 列表卡片顶部一条 104px 横幅，鼠标上去轻微放大
- 详情页顶部一张 16:9 大图（桌面约 210px，手机全宽），鼠标是放大镜，点开看原图（README 正文里的图片同样点开看）
- 大图看的是原图，点任意处或按 `Esc` 关闭
- 图没加载出来（网络不通、仓库太新还没生成）时不会留破图，自动退回渐变占位块，上面显示 `owner/repo`

### 界面语言

- 十种界面语言：简体中文、繁體中文、English、日本語、한국어、Français、Deutsch、Español、Русский、Português。顶栏语言下拉框、设置里的「界面语言」都能切换，选择会被记住。
- 语言层只处理界面文案——菜单、按钮、提示、弹窗和设置；仓库名、描述、README 和对话内容始终保留原文。
- 实现方式是整串精确匹配加少量带数字的正则兜底，再用 `MutationObserver` 补翻新渲染的节点，所以搜索结果、详情抽屉和流式输出的 AI 文本都会跟着当前语言走。后加的七种语言若有个别词条缺失，会优先回退英文，避免页面里突然冒出半句中文。

### 关于 API 配额

GitHub 匿名访问的限制比较紧：

| 资源 | 匿名 | 配置 Token 后 |
| --- | --- | --- |
| 搜索接口 | 10 次 / 分钟 | 30 次 / 分钟 |
| 其它接口 | 60 次 / 小时 | 5000 次 / 小时 |

左下角会实时显示剩余额度。用久了遇到「额度用完了」，在「设置」里填一个 Personal Access Token 就能基本消除这个烦恼：

1. 打开 https://github.com/settings/tokens/new
2. 备注随便写，**scope 一个都不用勾**（公开仓库读取不需要任何权限）
3. 生成后复制 `ghp_` 开头的字符串，粘贴进设置里保存

Token 只写在本机 `localStorage`，不上传任何地方。清空浏览器数据会一起清掉。

### 目录结构

```
USE-GITHUB/
├── index.html              # 页面骨架
├── assets/
│   ├── css/style.css       # 视觉系统（深/浅色、响应式）
│   ├── js/
│   │   ├── app.js          # 状态机、GitHub API、AI 搜索、渲染、缓存
│   │   ├── langs.js        # 日 / 韩 / 法 / 德 / 西 / 俄 / 葡 七种语言词典
│   │   ├── i18n.js         # 10 种界面语言、下拉切换、动态补翻
│   │   └── markdown.js     # 自研 MiniMark：安全渲染 README
│   ├── logo.svg            # 主标识：星核 + 星轨（大尺寸用）
│   ├── logo-mark.svg       # 紧凑标识：侧栏 36px 用
│   └── favicon.svg         # 浏览器标签图标（16px 简化版）
├── preview.png             # 界面预览（首页）
├── preview-chat.png        # 界面预览（Chat Agent 页）
├── preview-language.png    # 界面预览（英文界面）
├── preview-logo.png        # 标识展示（尺寸 / 深浅底）
├── preview-mobile-home.png # 手机首页
├── preview-mobile-search.png
├── preview-mobile-drawer.png
├── preview-mobile-chat.png
├── preview-mobile-settings.png
├── start.bat               # 一键启动本地服务
└── README.md
```

### 实现要点

- **无依赖**：没有 Vue/React，没有 marked.js，也没有 AI SDK，全部手写。好处是断网也能打开界面，坏处是功能边界由自己控制。
- **缓存分层**：搜索结果 10 分钟、trending 5 分钟、仓库详情 10 分钟、README 15 分钟、语言分布 30 分钟；缓存超过 60 条按时间淘汰，避免撑爆 localStorage。
- **请求竞态**：搜索时若还有请求在飞，新的一次不会丢掉，而是排在队尾，等前一次收尾后立刻发出，所以快速改关键词也不会串结果。
- **AI 输出兜底**：模型返回的 JSON 先剥代码块、再截首尾花括号、去尾逗号后重试解析；语言名走白名单校验，`topic:` 只留小写字母数字和连字符，排除词剔除特殊符号，星标范围和排序方式都夹在合法区间里，模型胡说也不会把查询拼坏。
- **AI 理解缓存**：同一句话 + 同样的语言/星标偏好，24 小时内直接复用上次的检索条件，最多留 20 条，重复搜不花 token。
- **翻译分段**：整份 README 按行切成 1800 字符一段、代码围栏不断开；每段三档降级（1800/1100/700），空返回、`finish_reason=length`、译文明显短于原文都算失败并降档重来，翻不动的段保留原文并允许「补翻失败段」。译文剥掉模型自作主张加的外层 ```，再走和原文同一套 MiniMark 渲染，XSS 防护不打折。
- **可取消**：`AbortController` 一路传到 `fetch`，点「取消」直接掐断当前这一段的连接；已经翻好的段留在内存和页面里，接着点「继续翻译」只补没翻的段，不重发已完成的请求。
- **增量渲染**：每翻完一段就把整篇重新拼一次（已翻用中文、没翻用原文）替换 `.md` 内容，替换前记住视口顶部是哪个块，替换后按它把滚动位置对回去，所以边翻边读不会跳。
- **总结与问答分开**：总结、问答、翻译三套提示词，各自缓存键（`ug:sum2:` 只缓存总结 / `ug:tr:` 只缓存译文）；总结吃 README 前 18000 字并压到 500 字以内，问答每次带 16000 字资料 + 最近 10 条对话，所以答得具体，但每次提问都算一次请求。
- **流式**：总结与问答走 `stream: true`，自己解 SSE（逐行 `data:` 解析，兼容 `[DONE]` 和心跳），收到一段就重渲染一次（160ms 节流），中途断流则保留已收到的部分；网关回非 `text/event-stream` 时自动改读整包 JSON，功能不退化。
- **预览图**：用 `opengraph.githubassets.com/1/{owner}/{repo}` 拿 GitHub 自动生成的仓库图，`loading="lazy"` 懒加载，失败就 `display:none` 露出渐变占位，不留破图。
- **推荐卡片不靠模型吹**：Chat Agent 只负责给仓库名，星标/语言/简介/更新时间全部现拉 GitHub 接口，模型写错名字就查不到、不会显示假数据；`Promise.all` 并发拉取，失败项单独列「没找到」。
- **停止生成保留半截**：`AbortController` 掐断请求后，`aiChatStream` 会把已收到的文本原样返回，前端据此落一条带「（已停止生成）」的消息，而不是报错或整段消失。
- **XSS 防护**：README 先抽出代码块，再剥离其余 HTML 标签、解析 Markdown，最后只输出自己生成的标签。仓库描述、topic、Release 正文均做转义。AI 返回的文本同样只当纯文本渲染。
- **图片重写**：README 里的 `./assets/x.png` 会转成 `raw.githubusercontent.com/{repo}/{branch}/assets/x.png`；加载失败的图片自动隐藏，不留破图。
- **失败降级**：额度耗尽、网络不通、仓库无 README、空仓库、AI 没配 Key、Key 失效、模型超时，都有独立提示和恢复入口，不会白屏。AI 挂了还能一键「改用关键词搜索」。

### 已知限制

- GitHub Search API 单次查询最多返回 1000 条，这是接口限制，不是页面限制。
- 部分仓库的 README 超过 1 MB，接口会拒绝返回，此时抽屉里会提示读取失败。
- README 中的图片托管在 `raw.githubusercontent.com`，国内网络可能加载不全。
- 预览图来自 `opengraph.githubassets.com`，同样可能被网络挡住；挡住的卡片只显示渐变占位，不影响点进详情。
- AI 总结一次请求：输入最多 18000 字、输出压到 500 字以内（`max_tokens` 1000 兜底）；问答每问一次都要重带 16000 字资料，长文档单次可能上万 tokens，按量计费时留意提问频率。
- 只有公开仓库可见；私有仓库需要 token 具备 `repo` 权限，本页面按公开数据设计，不处理私有仓库。
- AI 搜索的质量取决于你接的模型；小模型可能把需求翻译偏，此时看「AI 理解条」并点掉不对的条件更快。
- README 翻译覆盖前 20000 字符，再长就只有前 20000 字符有中文。
- Chat Agent 的推荐卡片要额外调 `GET /repos/*`（走 core 额度，匿名 60 次/小时），一次推荐 4 个就是 4 次；配上 Token 后基本无感。仓库重命名会导致 `full_name` 和模型写的不一致，卡片会显示 GitHub 现在的正式名字。
- Chat Agent 每段只记最近 40 条消息、最多留 60 段历史，清空浏览器数据会一起清掉；长对话会截断上下文（每轮带最近 16 条、单条最多 2000 字）。
- 翻译和 AI 搜索共用一份额度：一篇 9000 字符的 README 约发 5 次请求，20000 字符约 11 次（缓存命中的不算），按量计费时留意「重新翻译」和「补翻」的频率。
- AI 请求是你浏览器直接发出去的，如果服务商不允许跨域（少数自建网关默认关闭 CORS），会提示网络错误，这种只能换成允许跨域的中转地址。

### 数据来源

仓库、用户、README、Release 等全部来自 GitHub REST API v3 公开接口；AI 部分只把检索需求转成条件，不产出任何仓库数据。页面不做二次存储或上报。



