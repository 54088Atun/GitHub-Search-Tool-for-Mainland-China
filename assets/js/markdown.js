/* ═══════════════════════════════════════════════════════════
   MiniMark — 轻量、安全的 Markdown 渲染器
   专为 GitHub README 优化：
   · 先抽出代码块，再剥离其余 HTML（消除 XSS 面），最后解析 Markdown
   · 相对图片 / 链接自动重写为 raw.githubusercontent.com
   · 支持标题、列表、代码块、引用、表格、徽章行、图片居中
   不依赖任何外部 CDN。
   ═══════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  var TOKEN = '\u0000';

  /* ── 基础转义 ── */
  function escapeHtml(s) {
    return String(s)
      .replace(/&(?!(amp|lt|gt|quot|#\d+|#x[0-9a-fA-F]+|nbsp|apos|middot|hellip|mdash|ndash|times|divide|rarr|larr|copy|reg|trade|bull|ldquo|rdquo|lsquo|rsquo|laquo|raquo|deg|plusmn|frac12|frac14|frac34|sup2|sup3|micro|para|sect|dagger|euro|pound|yen|cent);)/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function attr(tag, name) {
    var re = new RegExp(name + '\\s*=\\s*["\']([^"\']*)["\']', 'i');
    var m = tag.match(re);
    return m ? m[1] : '';
  }

  /* ── HTML 预处理：把 HTML 标签转成可读内容或直接移除 ── */
  function preprocess(text) {
    var s = String(text || '').replace(/\r\n?/g, '\n');
    s = s.replace(/<!--[\s\S]*?-->/g, '');
    s = s.replace(/<br\s*\/?>/gi, '\n');
    s = s.replace(/<hr\s*\/?>/gi, '\n\n---\n\n');

    // <img ...> → markdown 图片
    s = s.replace(/<img\b[^>]*>/gi, function (tag) {
      var src = attr(tag, 'src');
      if (!src) return '';
      var alt = attr(tag, 'alt') || '';
      var w = attr(tag, 'width');
      var h = attr(tag, 'height');
      if ((w && parseInt(w, 10) <= 24) || (h && parseInt(h, 10) <= 24)) return ''; // 忽略 1px 追踪图
      return '\n\n![' + alt.replace(/\n/g, ' ') + '](' + src + ')\n\n';
    });

    // <a href="x">text</a> → markdown 链接
    s = s.replace(/<a\b[^>]*>([\s\S]*?)<\/a>/gi, function (tag, inner) {
      var href = attr(tag, 'href');
      var txt = inner.replace(/<[^>]*>/g, '').trim();
      if (!href || !txt) return txt;
      return '[' + txt + '](' + href + ')';
    });

    // 移除其余 HTML 标签，但保留内部文字
    s = s.replace(/<\/?[a-zA-Z][^>]*>/g, '');

    // 折叠多余空行
    s = s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n');
    return s.trim();
  }

  /* ── URL 重写 ── */
  function resolveUrl(raw, ctx, isImage) {
    var url = String(raw || '').trim().replace(/^<|>$/g, '');
    if (!url) return '';
    if (/^(https?:|data:|mailto:|tel:)/i.test(url)) return url;
    if (url.charAt(0) === '#') return url;

    var path = url.replace(/^\.\//, '').replace(/^\//, '');
    if (!ctx || !ctx.full) return url;

    // 过滤掉非代码资源（避免大量无效请求）
    if (/\.(zip|tar|gz|pdf|exe|dmg|apk|jar|whl)$/i.test(path)) return '';

    var branch = ctx.branch || 'HEAD';
    var base = isImage
      ? 'https://raw.githubusercontent.com/' + ctx.full + '/' + branch + '/'
      : 'https://github.com/' + ctx.full + '/blob/' + branch + '/';
    return base + path;
  }

  /* ── 行内解析 ── */
  function inline(text, ctx) {
    var codes = [];
    var s = String(text);

    // 保护行内代码
    s = s.replace(/`([^`\n]+)`/g, function (m, code) {
      codes.push(code);
      return TOKEN + 'C' + (codes.length - 1) + TOKEN;
    });

    // 图片
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, function (m, alt, url) {
      var src = resolveUrl(url, ctx, true);
      if (!src) return '';
      return '<img src="' + escapeHtml(src) + '" alt="' + escapeHtml(alt) +
             '" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display=\'none\'">';
    });

    // 链接
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, function (m, txt, url) {
      var href = resolveUrl(url, ctx, false);
      if (!href) return txt;
      var inner = txt.replace(/`([^`\n]+)`/g, '<code>$1</code>');
      return '<a href="' + escapeHtml(href) + '" target="_blank" rel="noopener noreferrer">' + inner + '</a>';
    });

    // 强调
    s = s.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*\w])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');

    // 裸链接
    s = s.replace(/(^|[\s(（])((?:https?:\/\/|www\.)[^\s<)<）]*)/g, function (m, pre, url) {
      var href = url.indexOf('http') === 0 ? url : 'https://' + url;
      return pre + '<a href="' + escapeHtml(href) + '" target="_blank" rel="noopener noreferrer">' + url + '</a>';
    });

    // 还原代码
    s = s.replace(new RegExp(TOKEN + 'C(\\d+)' + TOKEN, 'g'), function (m, i) {
      return '<code>' + escapeHtml(codes[+i]) + '</code>';
    });

    return s;
  }

  /* ── 块级解析 ── */
  function blocks(src, ctx) {
    var lines = src.split('\n');
    var out = [];
    var i = 0;
    var para = [];
    var list = null;

    function flushPara() {
      if (!para.length) return;
      var text = para.join(' ').trim();
      para = [];
      if (!text) return;
      var html = inline(text, ctx);
      if (!html) return;
      var stripped = html.replace(/<img[^>]*>/g, '').replace(/<\/?a\b[^>]*>/g, '').trim();
      if (!stripped && html.indexOf('<img') > -1) {
        out.push('<p class="badge-row">' + html + '</p>');
      } else {
        out.push('<p>' + html + '</p>');
      }
    }

    function flushList() {
      if (!list) return;
      var tag = list.type === 'ol' ? 'ol' : 'ul';
      out.push('<' + tag + '>' + list.items.map(function (it) {
        return '<li>' + inline(it, ctx) + '</li>';
      }).join('') + '</' + tag + '>');
      list = null;
    }

    function flushAll() { flushPara(); flushList(); }

    while (i < lines.length) {
      var raw = lines[i];
      var t = raw.trim();
      var m;

      // 代码块占位符
      if (t.length > 3 && t.charAt(0) === TOKEN && t.charAt(1) === 'B') {
        flushAll();
        var idx = parseInt(t.slice(2, -1), 10);
        var blk = ctx && ctx.__blocks ? ctx.__blocks[idx] : null;
        if (blk) {
          out.push('<pre><code>' + escapeHtml(blk.code) + '</code></pre>');
        }
        i++;
        continue;
      }

      if (!t) { flushAll(); i++; continue; }

      // 标题
      m = t.match(/^(#{1,6})\s+(.+)$/);
      if (m) {
        flushAll();
        var lv = m[1].length;
        out.push('<h' + lv + '>' + inline(m[2].replace(/\s+#+\s*$/, ''), ctx) + '</h' + lv + '>');
        i++;
        continue;
      }

      // 分隔线
      if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(t)) {
        flushAll();
        out.push('<hr>');
        i++;
        continue;
      }

      // 引用（源码已整体转义，行首的 ">" 会变成 "&gt;"）
      if (t.slice(0, 4) === '&gt;') {
        flushAll();
        var quote = [];
        while (i < lines.length && lines[i].trim().slice(0, 4) === '&gt;') {
          quote.push(lines[i].trim().replace(/^&gt;\s?/, ''));
          i++;
        }
        out.push('<blockquote>' + inline(quote.join(' '), ctx) + '</blockquote>');
        continue;
      }

      // 表格
      if (t.indexOf('|') > -1 && lines[i + 1] && /^\s*\|?[\s:-]*-{2,}[\s:|-]*$/.test(lines[i + 1])) {
        flushAll();
        var header = splitRow(t);
        var align = splitRow(lines[i + 1]).map(function (c) {
          if (/^:.*:$/.test(c)) return 'center';
          if (/^:/.test(c)) return 'left';
          if (/:$/.test(c)) return 'right';
          return '';
        });
        i += 2;
        var rows = [];
        while (i < lines.length && lines[i].trim().indexOf('|') > -1) {
          rows.push(splitRow(lines[i].trim()));
          i++;
        }
        var th = header.map(function (c, k) {
          return '<th' + (align[k] ? ' style="text-align:' + align[k] + '"' : '') + '>' + inline(c, ctx) + '</th>';
        }).join('');
        var tb = rows.map(function (r) {
          return '<tr>' + header.map(function (_, k) {
            return '<td' + (align[k] ? ' style="text-align:' + align[k] + '"' : '') + '>' + inline(r[k] || '', ctx) + '</td>';
          }).join('') + '</tr>';
        }).join('');
        out.push('<table><thead><tr>' + th + '</tr></thead><tbody>' + tb + '</tbody></table>');
        continue;
      }

      // 无序列表
      m = raw.match(/^\s*[-*+]\s+(.*)$/);
      if (m) {
        flushPara();
        if (list && list.type !== 'ul') flushList();
        if (!list) list = { type: 'ul', items: [] };
        list.items.push(m[1]);
        i++;
        continue;
      }

      // 有序列表
      m = raw.match(/^\s*\d+[.)]\s+(.*)$/);
      if (m) {
        flushPara();
        if (list && list.type !== 'ol') flushList();
        if (!list) list = { type: 'ol', items: [] };
        list.items.push(m[1]);
        i++;
        continue;
      }

      // 列表续行
      if (list && /^\s{2,}\S/.test(raw)) {
        list.items[list.items.length - 1] += ' ' + t;
        i++;
        continue;
      }

      // 普通段落
      if (list) flushList();
      para.push(t);
      i++;
    }

    flushAll();
    return out.join('\n');
  }

  function splitRow(line) {
    var s = line.trim();
    if (s.charAt(0) === '|') s = s.slice(1);
    if (s.charAt(s.length - 1) === '|') s = s.slice(0, -1);
    return s.split('|').map(function (c) { return c.trim(); });
  }

  /* ── 入口 ── */
  function render(md, ctx) {
    ctx = ctx || {};
    var codeBlocks = [];
    var source = String(md == null ? '' : md).replace(/\r\n?/g, '\n');

    // 先抽出 fenced code 再清洗 HTML：代码块里的 <div> / <img> 是示例内容，不能被当标签删掉
    source = source.replace(/```([^\n`]*)\n([\s\S]*?)(?:```|$)/g, function (m, lang, code) {
      codeBlocks.push({ lang: (lang || '').trim(), code: code.replace(/\n$/, '') });
      return '\n' + TOKEN + 'B' + (codeBlocks.length - 1) + TOKEN + '\n';
    });

    var escaped = escapeHtml(preprocess(source));
    var ctx2 = {};
    for (var k in ctx) { if (Object.prototype.hasOwnProperty.call(ctx, k)) ctx2[k] = ctx[k]; }
    ctx2.__blocks = codeBlocks;

    var html = blocks(escaped, ctx2);
    return html.replace(new RegExp(TOKEN, 'g'), '');
  }

  global.MiniMark = { render: render, escapeHtml: escapeHtml };
})(window);
