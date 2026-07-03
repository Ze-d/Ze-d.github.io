# Brutalist Terminal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 Hexo + Butterfly 博客视觉改造为暗色极简终端风格 (Brutalist Terminal)

**Architecture:** 不修改主题源文件；通过 Hexo inject 机制注入单文件 CSS (`source/css/brutalist.css`) 覆盖所有视觉样式；通过 Butterfly 配置文件关闭不需要的功能。

**Tech Stack:** Hexo 7.3, Butterfly 5.3.5, CSS (注入)

## Global Constraints

- 不修改 `themes/butterfly/` 下的任何 Pug/Stul/JS 源文件
- 所有样式覆盖在 `source/css/brutalist.css` 单文件中完成
- 暗色为唯一模式，无亮色切换
- 配色: 纯黑白灰，无彩色 (`#49B1F5` 不得出现)
- 字体: 全局等宽

---

## File Structure

| 文件 | 操作 | 职责 |
|------|------|------|
| `themes/butterfly/_config.yml` | Modify | 关闭 darkmode toggle、cover、背景图、rightside 等 |
| `source/css/brutalist.css` | Create | 所有自定义 CSS 覆盖 |
| `_config.yml` (root) | Modify | 添加 inject 配置引入 brutalist.css |

---

### Task 1: Butterfly 主题配置调整

**Files:**
- Modify: `themes/butterfly/_config.yml`

**Produces:** 关闭所有不需要的功能，为 CSS 覆盖扫清障碍

- [ ] **Step 1: 修改 display_mode 和 darkmode**

找到并修改以下配置项：

```yaml
# Line 803: 默认暗色
display_mode: dark

# Line 378-389: 关闭暗色模式切换
darkmode:
  enable: false
  button: false
  autoChangeMode: false
```

- [ ] **Step 2: 关闭封面图和背景图**

```yaml
# Line 64: 关闭顶部大图
disable_top_img: true

# Line 96: 移除背景图
background: false

# Line 92: 移除 footer 背景图
footer_img: false

# Line 98-101: 关闭封面图
cover:
  index_enable: false
  aside_enable: false
  archives_enable: false
```

- [ ] **Step 3: 简化首页文章展示**

```yaml
# Line 177: 使用最简单的布局 (封面在左，但我们关了封面所以无所谓)
index_layout: 1

# Line 184-187: 关闭首页文章摘要
index_post_content:
  method: false

# Line 118-127: 首页 meta 只保留日期
post_meta:
  page:
    date_type: created
    date_format: date
    categories: false
    tags: false
    label: true
```

- [ ] **Step 4: 关闭不需要的 UI 功能**

```yaml
# Line 375: 关闭阅读模式
readmode: false

# Line 800: 关闭页面过渡动画
enter_transitions: false

# Line 29-44: 代码块关闭 macStyle
code_blocks:
  theme: darker
  macStyle: false
  copy: false
  language: false
```

- [ ] **Step 5: 清理菜单和社交链接**

```yaml
# Line 19-25: 简化菜单
menu:
  Posts: / || fas fa-file
  Tags: /tags/ || fas fa-tags
  Links: /links/ || fas fa-link

# Line 46-51: 清空社交链接 (保留空结构)
social:
```

- [ ] **Step 6: 提交**

```bash
git add themes/butterfly/_config.yml
git commit -m "config: disable Butterfly features for brutalist terminal theme"
```

---

### Task 2: 创建 Brutalist CSS — 变量重置、全局排版

**Files:**
- Create: `source/css/brutalist.css`

**Produces:** `--variable` 覆盖完成，全局等宽字体生效，暗色背景生效

- [ ] **Step 1: 创建 brutalist.css — CSS 变量重置**

写入 `source/css/brutalist.css`:

```css
/* ==========================================
   Brutalist Terminal — CSS Variable Reset
   ========================================== */

:root {
  /* Background — deep black */
  --global-bg: #0a0a0a;
  --card-bg: #0f0f0f;
  --sidebar-bg: #0a0a0a;
  --sidebar-menu-bg: #0f0f0f;
  --search-bg: #0f0f0f;
  --preloader-bg: #0a0a0a;

  /* Text */
  --global-font-size: 13px;
  --font-color: #c0c0c0;

  /* Borders & separators */
  --hr-border: #1a1a1a;
  --hr-before-color: #333;
  --tab-border-color: #1a1a1a;
  --light-grey: #1a1a1a;
  --dark-grey: #333;
  --white: #e0e0e0;
  --text-highlight-color: #e0e0e0;

  /* Code */
  --blockquote-color: #999;
  --blockquote-bg: #0f0f0f;

  /* Misc — neutralize all Butterfly accent colors */
  --btn-color: #999;
  --btn-bg: #0f0f0f;
  --btn-hover-color: #e0e0e0;
  --text-bg-hover: rgba(255, 255, 255, 0.05);
  --pseudo-hover: #333;
  --headline-presudo: #555;
  --scrollbar-color: #222;
  --default-bg-color: #333;
  --zoom-bg: #0a0a0a;
  --mark-bg: rgba(255, 255, 255, 0.15);
  --tab-button-bg: #0f0f0f;
  --tab-button-color: #888;
  --tab-button-hover-bg: #1a1a1a;
  --tab-button-active-bg: #1a1a1a;
  --reward-pop: #0f0f0f;
  --toc-link-color: #888;

  /* Card shadows — remove */
  --card-box-shadow: none;
  --card-hover-box-shadow: none;
}

/* Override dark mode attribute too (if darkmode toggle leaves residue) */
[data-theme='dark'] {
  --global-bg: #0a0a0a;
  --font-color: #c0c0c0;
  --card-bg: #0f0f0f;
  --sidebar-bg: #0a0a0a;
  --search-bg: #0f0f0f;
  --hr-border: #1a1a1a;
  --hr-before-color: #333;
  --tab-border-color: #1a1a1a;
  --blockquote-color: #999;
  --blockquote-bg: #0f0f0f;
  --btn-color: #999;
  --btn-bg: #0f0f0f;
  --btn-hover-color: #e0e0e0;
  --text-bg-hover: rgba(255, 255, 255, 0.05);
  --light-grey: #1a1a1a;
  --dark-grey: #333;
  --white: #e0e0e0;
  --text-highlight-color: #e0e0e0;
  --scrollbar-color: #222;
  --zoom-bg: #0a0a0a;
  --mark-bg: rgba(255, 255, 255, 0.15);
  --card-box-shadow: none;
  --card-hover-box-shadow: none;
  --toc-link-color: #888;
}
```

- [ ] **Step 2: 全局排版 — 等宽字体 + 基础样式**

在上述文件末尾追加:

```css
/* ==========================================
   Global Typography — All Monospace
   ========================================== */

body {
  font-family: 'JetBrains Mono', 'Cascadia Code', 'Fira Code',
               'Consolas', 'Courier New', monospace !important;
  font-size: 13px;
  line-height: 1.8;
  background: #0a0a0a;
  color: #c0c0c0;
}

/* Code font — same as body */
code,
pre,
figure.highlight,
kbd,
samp {
  font-family: 'JetBrains Mono', 'Cascadia Code', 'Fira Code',
               'Consolas', 'Courier New', monospace !important;
}

/* Links — underline only, no color */
a {
  color: #c0c0c0;
  text-decoration: underline;
  text-decoration-color: #444;
  text-underline-offset: 3px;
}

a:hover {
  color: #e0e0e0;
  text-decoration-color: #888;
}

/* Site title */
#site-title {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0;
}

#site-subtitle {
  font-size: 11px;
  color: #666;
}

/* Global line-height for readability */
#content-inner,
#article-container,
.recent-posts {
  line-height: 1.8;
}

/* Scrollbar — minimal */
*::-webkit-scrollbar {
  width: 3px;
}

*::-webkit-scrollbar-thumb {
  background: #222;
}
```

- [ ] **Step 3: 提交**

```bash
git add source/css/brutalist.css
git commit -m "feat: add brutalist CSS — variable reset and monospace typography"
```

---

### Task 3: Brutalist CSS — 首页极简列表

**Files:**
- Modify: `source/css/brutalist.css` (追加)

**Produces:** 首页显示纯文字列表，无卡片感，细线分隔

- [ ] **Step 1: 首页列表样式 — 移除卡片样式，改为细线分隔**

在 `source/css/brutalist.css` 末尾追加:

```css
/* ==========================================
   Homepage — Minimal Text List
   ========================================== */

/* Remove card box and background from post items */
.recent-post-item {
  background: transparent !important;
  box-shadow: none !important;
  border: none !important;
  border-radius: 0 !important;
  padding: 10px 0 !important;
  margin: 0 !important;
}

/* Thin line separator between posts */
.recent-post-item + .recent-post-item {
  border-top: 1px solid #1a1a1a !important;
}

/* Hide cover images on homepage */
.recent-post-item .post_cover {
  display: none !important;
}

/* Article title — compact and clean */
.recent-post-info .article-title {
  font-size: 14px;
  font-weight: 500;
  color: #d0d0d0;
  text-decoration: none;
}

.recent-post-info .article-title:hover {
  color: #f0f0f0;
}

/* Date — small, muted, right-aligned or inline */
.recent-post-info .article-meta-wrap {
  font-size: 10px;
  color: #555;
  margin-top: 2px;
}

.recent-post-info .article-meta-wrap a,
.recent-post-info .article-meta-wrap time,
.recent-post-info .article-meta-wrap .post-meta-date {
  color: #555 !important;
  font-size: 10px;
}

/* Hide meta icons */
.recent-post-info .article-meta-wrap i {
  color: #555;
  font-size: 9px;
}

.recent-post-info .article-meta-separator {
  color: #333;
}

/* Remove content excerpt */
.recent-post-info .content {
  display: none;
}

/* Pagination — minimal text */
#pagination .pagination {
  text-align: left;
  margin-top: 32px;
}

#pagination a,
#pagination span {
  font-size: 11px;
  color: #666 !important;
  background: transparent !important;
  border: none !important;
  padding: 0;
  text-decoration: none;
}

#pagination a:hover {
  color: #c0c0c0 !important;
}

/* Hide sticky pin icon */
.recent-post-info .article-title .sticky {
  display: none;
}
```

- [ ] **Step 2: 提交**

```bash
git add source/css/brutalist.css
git commit -m "feat: brutalist homepage — minimal text list with thin separators"
```

---

### Task 4: Brutalist CSS — 代码块和文章内页

**Files:**
- Modify: `source/css/brutalist.css` (追加)

**Produces:** 代码块左侧细线风格，文章排版舒适

- [ ] **Step 1: 代码块 — 左侧细线风格**

在 `source/css/brutalist.css` 末尾追加:

```css
/* ==========================================
   Code Blocks — Minimal Left Border
   ========================================== */

/* Remove box shadow and rounded corners */
figure.highlight {
  background: #0f0f0f;
  border: none;
  border-radius: 0;
  box-shadow: none;
  margin: 16px 0;
}

/* Add left border instead of box */
figure.highlight table,
figure.highlight > div,
figure.highlight > pre {
  border-left: 2px solid #333;
  border-radius: 0;
}

/* Code block background */
figure.highlight .code,
figure.highlight pre {
  background: #0f0f0f;
  color: #999;
}

/* Gutter (line numbers) — muted */
figure.highlight .gutter {
  background: #0d0d0d;
  color: #444;
  border-right: 1px solid #1a1a1a;
}

figure.highlight .gutter pre {
  color: #444;
}

/* Remove toolbar (copy/language buttons) */
figure.highlight .highlight-tools,
figure.highlight .copy-button,
.highlight-tools {
  display: none !important;
}

/* Inline code */
code {
  background: #111;
  color: #aaa;
  padding: 1px 6px;
  border-radius: 2px;
  font-size: 12px;
}

/* Code in headings should inherit heading size */
h1 code, h2 code, h3 code, h4 code {
  font-size: inherit;
}

/* Pre blocks */
pre {
  background: #0f0f0f;
  padding: 12px 16px;
  border-radius: 0;
  border-left: 2px solid #333;
  overflow-x: auto;
}

pre code {
  background: transparent;
  padding: 0;
}
```

- [ ] **Step 2: 文章排版**

追加:

```css
/* ==========================================
   Article Page — Typography
   ========================================== */

/* Article title */
#post-info h1,
.post-title {
  font-size: 18px;
  font-weight: 600;
  color: #e0e0e0;
  line-height: 1.4;
}

/* Post meta */
#post-info .article-meta,
.post-meta {
  font-size: 10px;
  color: #555;
}

#post-info .article-meta a,
#post-info .article-meta time,
.post-meta a,
.post-meta time {
  color: #555;
}

#post-info .article-meta i {
  color: #444;
}

/* Headings */
#article-container h1,
#article-container h2,
#article-container h3,
#article-container h4,
#article-container h5,
#article-container h6 {
  font-family: inherit;
  color: #e0e0e0;
  margin: 1.5em 0 0.6em;
  font-weight: 600;
  border: none;
}

#article-container h1 { font-size: 16px; }
#article-container h2 {
  font-size: 15px;
  padding-bottom: 4px;
  border-bottom: 1px solid #222;
}
#article-container h3 { font-size: 14px; }
#article-container h4 { font-size: 13px; }

/* Paragraphs */
#article-container p {
  margin: 0.8em 0;
  color: #c0c0c0;
}

/* Blockquote — left border */
blockquote,
#article-container blockquote {
  background: #0f0f0f;
  border-left: 2px solid #333;
  color: #999;
  padding: 8px 16px;
  margin: 16px 0;
  border-radius: 0;
}

/* Horizontal rule */
hr {
  border: none;
  border-top: 1px solid #1a1a1a;
  margin: 32px 0;
}

/* Lists */
#article-container ul,
#article-container ol {
  padding-left: 1.5em;
  color: #c0c0c0;
}

#article-container li {
  margin: 0.3em 0;
}

/* Tables — minimal */
#article-container table {
  border-collapse: collapse;
  width: 100%;
  margin: 16px 0;
}

#article-container th {
  background: #0f0f0f;
  color: #999;
  font-weight: 600;
  padding: 8px 12px;
  text-align: left;
  border-bottom: 2px solid #222;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

#article-container td {
  padding: 8px 12px;
  border-bottom: 1px solid #1a1a1a;
  color: #c0c0c0;
}

/* Images — subtle frame */
#article-container img {
  border: 1px solid #1a1a1a;
  border-radius: 2px;
}

/* Strong / bold */
#article-container strong {
  color: #e0e0e0;
  font-weight: 600;
}

/* Post copyright block */
.post-copyright {
  background: #0f0f0f;
  border: 1px solid #1a1a1a;
  border-radius: 0;
  color: #888;
  font-size: 11px;
}

/* Related posts */
.related-posts {
  border-top: 1px solid #1a1a1a;
  padding-top: 16px;
}

.related-posts a {
  color: #999;
}

/* Tags and categories */
.article-meta__tags,
.article-meta__categories {
  color: #555 !important;
}

.article-meta__tags:hover,
.article-meta__categories:hover {
  color: #999 !important;
}
```

- [ ] **Step 3: 提交**

```bash
git add source/css/brutalist.css
git commit -m "feat: brutalist code blocks and article typography"
```

---

### Task 5: Brutalist CSS — 导航、页脚、清理

**Files:**
- Modify: `source/css/brutalist.css` (追加)

**Produces:** 完成剩余区域的视觉改造

- [ ] **Step 1: 导航栏、页脚、侧边栏清理**

在 `source/css/brutalist.css` 末尾追加:

```css
/* ==========================================
   Navigation — Minimal Text
   ========================================== */

#nav {
  background: #0a0a0a;
  border-bottom: 1px solid #1a1a1a;
  box-shadow: none;
}

#nav a,
#nav .site-page {
  color: #888;
  font-size: 12px;
  text-decoration: none;
}

#nav a:hover,
#nav .site-page:hover {
  color: #e0e0e0;
}

/* Nav menu items */
#nav #menus a {
  text-decoration: none;
}

/* Nav icons — smaller and muted */
#nav i {
  color: #555;
  font-size: 11px;
}

/* Mobile menu toggle */
#nav #toggle-menu {
  color: #888;
}

/* ==========================================
   Footer — Minimal
   ========================================== */

#footer {
  background: transparent;
  border-top: 1px solid #1a1a1a;
  padding: 20px 0;
  color: #555;
  font-size: 11px;
}

#footer a {
  color: #666;
  text-decoration: none;
}

#footer a:hover {
  color: #999;
}

#footer .framework-info {
  color: #444;
}

/* Remove footer background image overlay */
#footer:before {
  display: none;
}

/* ==========================================
   Sidebar / Widget
   ========================================== */

#aside-content .card-widget {
  background: #0f0f0f;
  border: 1px solid #1a1a1a;
  border-radius: 0;
  box-shadow: none;
}

#aside-content .card-widget .item-headline {
  font-size: 12px;
  color: #999;
  border-bottom: 1px solid #1a1a1a;
  padding-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

#aside-content .card-widget a {
  color: #888;
  text-decoration: none;
}

#aside-content .card-widget a:hover {
  color: #ccc;
}

/* Sidebar archive/tag/category lists */
#aside-content .card-archives a,
#aside-content .card-tags a,
#aside-content .card-categories a {
  font-size: 11px;
}

/* Avatar card */
#aside-content .card-info img {
  border: 1px solid #222;
  border-radius: 2px;
}

/* ==========================================
   Cleanup — Hide Unwanted Elements
   ========================================== */

/* Hide the rightside floating buttons */
#rightside {
  display: none !important;
}

/* Hide social share buttons */
#social-share,
.social-share,
.share-article {
  display: none !important;
}

/* Hide the #web_bg background overlay */
#web_bg {
  display: none !important;
}

/* Hide loading screen */
#loading-box,
.loading-box,
.pace {
  display: none !important;
}

/* Remove top banner images on all pages */
#page-header {
  background-image: none !important;
  background-color: transparent !important;
}

/* Hide post edit button, reward button */
.post-edit-link,
#reward {
  display: none !important;
}

/* Post nav (prev/next) */
#post-nav {
  border-top: 1px solid #1a1a1a;
  padding-top: 16px;
  margin-top: 32px;
}

#post-nav a {
  color: #888;
  font-size: 12px;
  text-decoration: none;
}

#post-nav a:hover {
  color: #ccc;
}

/* ==========================================
   Tags Page
   ========================================== */

.tag-cloud a,
.card-tags .tag-cloud a {
  color: #888;
  background: #0f0f0f;
  border: 1px solid #1a1a1a;
  border-radius: 2px;
  padding: 2px 8px;
  font-size: 11px;
  text-decoration: none;
}

.tag-cloud a:hover,
.card-tags .tag-cloud a:hover {
  color: #ccc;
  border-color: #333;
}
```

- [ ] **Step 2: 提交**

```bash
git add source/css/brutalist.css
git commit -m "feat: brutalist navigation, footer, and cleanup"
```

---

### Task 6: 注入 CSS 并构建验证

**Files:**
- Modify: `_config.yml` (root)
- Verify: `hexo generate` 无报错

- [ ] **Step 1: 在根 _config.yml 中添加 inject 配置**

在根目录 `_config.yml` 任意位置添加:

```yaml
# Inject custom CSS
inject:
  head:
    - <link rel="stylesheet" href="/css/brutalist.css">
  bottom:
```

- [ ] **Step 2: 构建验证**

```bash
npx hexo generate
```

Expected: 无报错，`public/` 目录生成成功，其中包含 `public/css/brutalist.css`

- [ ] **Step 3: 检查生成的 HTML 中是否包含 brutalist.css**

```bash
# Check that brutalist.css is referenced in the generated HTML
grep -r "brutalist.css" public/
```

Expected: 至少一个 HTML 文件中引用了 brutalist.css

- [ ] **Step 4: 本地预览验证**

```bash
npx hexo server
```

打开 http://localhost:4000，目视检查:
- [ ] 全局暗色背景 `#0a0a0a`
- [ ] 等宽字体生效
- [ ] 首页为文字列表 + 细线分隔
- [ ] 无蓝色 `#49B1F5` 残留
- [ ] 代码块为左侧细线风格
- [ ] 无右下角浮动按钮
- [ ] 页脚极简
- [ ] 移动端可读性良好

- [ ] **Step 5: 提交**

```bash
git add _config.yml
git commit -m "feat: inject brutalist.css into Hexo build"
```

---

## 验收检查清单

- [ ] `hexo generate` 构建无报错
- [ ] 全局暗色背景 `#0a0a0a`，无亮色元素
- [ ] 全局等宽字体生效
- [ ] 首页呈现极简文字列表，细线分隔，无卡片/封面图
- [ ] 代码块为左侧细线风格 (`border-left: 2px solid #333`)
- [ ] 无蓝色 `#49B1F5` 残留
- [ ] 右下角浮动按钮已隐藏
- [ ] 导航极简文字风格
- [ ] 页脚极简
- [ ] 移动端可读性良好
- [ ] Butterfly 主题源文件未被修改
