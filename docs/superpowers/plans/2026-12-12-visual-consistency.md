# 视觉一致性优化（第一轮）实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 修复审计出的 8 项结构/可读性问题，让博客从第一屏开始呈现极简终端风格，并恢复移动端目录等可用性。

**Architecture:** 不修改 Butterfly 的 Pug/Styl 源文件。通过主题配置关闭默认组件，通过单文件 `brutalist.css` 重做覆盖样式，通过 `scripts/inject-register.js` 注入 skip link 与首页 intro，新增独立 About/404 页面。字体与 OG 图作为静态资源加入 `source/`。

**Tech Stack:** Hexo 7.3、Butterfly 5.3.5、CSS、Node.js 脚本、Python 3（仅用于生成 OG 图）

**Spec:** `docs/superpowers/specs/2026-12-11-visual-consistency-design.md`

## Global Constraints

- 不修改 `themes/butterfly/` 下的 Pug/Styl 源文件，只改 `themes/butterfly/_config.yml`。
- 保留橙色强调色 `#f97316`；本轮不切换纯黑白。
- 不引入新的 Hexo 插件或前端框架。
- 字体只自托管 JetBrains Mono Latin 400/600；中文走系统 fallback，不做 CJK 子集。
- 所有改动在 `source` 分支；未得到用户明确指示前不 push、不 deploy。
- 设计文档是权威；冲突时以设计文档为准。

## Review Focus

- 移除头图/背景后，顶栏不能出现空白 60px 或白色导航闪烁。
- 中文回退不能出现方块/字体跳变；拉丁与代码必须使用 JetBrains Mono。
- 覆盖选择器必须真正赢过主题（站点标题、文章标题、文章元信息）。
- 移动端目录/回到顶部必须恢复，且目录浮层不能遮住正文操作。
- 隐藏侧栏后，正文不能变窄或错位；非文章页不能残留空 aside。
- 404 必须由 GitHub Pages 通过 `/404.html` 提供，`skip_render` 生效。
- 友链列表改写后不能破坏 `.flink` 的链接与外部跳转。
- OG 图不能出现空的 `og:image` 或重复冲突标签。

---

### Task 1: 资源与主题配置

**Files:**
- Create: `source/fonts/jetbrains-mono-400.woff2`
- Create: `source/fonts/jetbrains-mono-600.woff2`
- Create: `source/fonts/LICENSE`
- Create: `source/img/og.png`
- Delete: `source/img/bkground.png`
- Delete: `source/img/asuka.jpg`
- Modify: `themes/butterfly/_config.yml`
- Modify: `_config.yml`

**Interfaces:**
- Produces: `/fonts/jetbrains-mono-400.woff2`、`/fonts/jetbrains-mono-600.woff2`、`/img/og.png` 三个 URL，供 Task 2/3 的 CSS 与 head 注入使用。
- Produces: 主题配置中 `menu`、`avatar`、`disable_top_img`、`background`、`aside.*`、`share.use`、`code_blocks.*` 的最终值。

- [ ] **Step 1: 下载字体与许可证**

Run:

```bash
mkdir -p source/fonts
curl -fL -o source/fonts/jetbrains-mono-400.woff2 \
  https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.3.1/files/jetbrains-mono-latin-400-normal.woff2
curl -fL -o source/fonts/jetbrains-mono-600.woff2 \
  https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.3.1/files/jetbrains-mono-latin-600-normal.woff2
curl -fL -o source/fonts/LICENSE \
  https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono@5.3.1/LICENSE
```

Expected: 两个 woff2 均约 21KB，LICENSE 非空。若 5.3.1 返回 404，回退到 `5.2.5`。

- [ ] **Step 2: 生成 OG 图**

用 Python + PIL 生成 1200×630 的 `source/img/og.png`：背景 `#050505`，橙色 `$` prompt，白色 `Zed's Blog`，灰色 `Reading, Writing, Coding` 与 `https://ze-d.github.io`。字体优先 `C:/Windows/Fonts/consola.ttf`，不存在时用 PIL 默认字体。

Run:

```bash
python - <<'PY'
from PIL import Image, ImageDraw, ImageFont
W,H=1200,630
img=Image.new('RGB',(W,H),'#050505')
d=ImageDraw.Draw(img)
try:
    f_big=ImageFont.truetype('C:/Windows/Fonts/consola.ttf',72)
    f_mid=ImageFont.truetype('C:/Windows/Fonts/consola.ttf',32)
    f_small=ImageFont.truetype('C:/Windows/Fonts/consola.ttf',24)
except OSError:
    f_big=f_mid=f_small=ImageFont.load_default()
d.rectangle([40,40,W-40,H-40],outline='#1a1a1a',width=2)
d.text((80,120),'$',font=f_big,fill='#f97316')
d.text((150,120),"Zed's Blog",font=f_big,fill='#e0e0e0')
d.text((80,320),'Reading, Writing, Coding',font=f_mid,fill='#999999')
d.text((80,520),'https://ze-d.github.io',font=f_small,fill='#888888')
img.save('source/img/og.png',optimize=True)
PY
```

Expected: `source/img/og.png` 存在且小于 100KB。

- [ ] **Step 3: 处理大图**

Butterfly 主题自带同路径图片，会被合并进 `public/`。用 1×1 占位图覆盖站点路径，并删除主题中未被引用的默认大图：

```bash
python - <<'PY'
from PIL import Image
Image.new('RGB',(1,1),'#050505').save('source/img/bkground.png', optimize=True)
Image.new('RGB',(1,1),'#050505').save('source/img/asuka.jpg', quality=80, optimize=True)
PY
rm -f themes/butterfly/source/img/bkground.png themes/butterfly/source/img/asuka.jpg
```

Expected: 构建后 `public/img/bkground.png` < 1KB，`public/img/asuka.jpg` < 1KB。

- [ ] **Step 4: 修改主题配置**

在 `themes/butterfly/_config.yml` 中：

- `menu` 改为无图标五项：

```yaml
menu:
  Posts: /
  Tags: /tags/
  Archives: /archives/
  Links: /links/
  About: /about/
```

- `code_blocks.copy: true`、`code_blocks.language: true`
- `avatar.img: /img/og.png`（主题用该值生成 OG 图；可见头像由 CSS 隐藏）
- `disable_top_img: true`
- `default_top_img:` 留空
- `background:` 留空
- `aside.card_author.enable: false`
- `aside.card_announcement.enable: false`
- `aside.card_recent_post.enable: false`
- `aside.card_categories.enable: false`
- `aside.card_tags.enable: false`
- `aside.card_archives.enable: false`
- `aside.card_webinfo.enable: false`
- `aside.card_post_series.enable: false`
- `aside.button: false`
- `share.use:` 留空
- `hr_icon.enable: false`
- `toc.style_simple: true`
- `error_404.enable: false`（使用独立 404 页面）

- [ ] **Step 5: 修改根配置**

在 `_config.yml`：

- `skip_render` 增加 `404.html`
- `inject.head` 增加：

```yaml
    - <link rel="preload" href="/fonts/jetbrains-mono-400.woff2" as="font" type="font/woff2" crossorigin>
```

- [ ] **Step 6: 验证配置可加载**

Run:

```bash
npx hexo clean && npx hexo generate
grep -q 'href="/about/"' public/index.html && echo menu-ok
```

Expected: 构建退出码 0；输出 `menu-ok`。

---

### Task 2: CSS 基础、布局与组件

**Files:**
- Modify: `source/css/brutalist.css`（重写）

**Interfaces:**
- Consumes: `/fonts/jetbrains-mono-400.woff2`、`/fonts/jetbrains-mono-600.woff2`
- Produces: `.terminal-intro`、`.terminal-404`、`.skip-link` 等类名，供 Task 3 的 HTML/脚本使用。

- [ ] **Step 1: 建立字体与 token**

在 `brutalist.css` 顶部写 `@font-face`（400/600，`font-display: swap`），并在 `:root` 定义：

```css
--bg:#050505; --surface:#080808; --border:#1a1a1a;
--text:#bbb; --muted:#888; --dim:#777;
--accent:#f97316; --code-bg:#080808;
```

字体栈使用设计文档 5.3 的值。

- [ ] **Step 2: 重写全局与顶栏**

覆盖：

- `html { color-scheme: dark; }`
- `body` 背景、字号 15px、行高 1.75
- `#web_bg { display:none !important; }`
- `#page-header`、`#page-header.not-top-img`、`#nav`：背景 `#050505`，底部 1px 边框，高度 60px
- `#nav a` / `.site-name`：13px、`#888`、hover 橙色
- `#site-title`、`#page-header #site-title` 使用更高优先级覆盖为 15px
- 页脚：12px、`#888`、顶部 1px 边框

- [ ] **Step 3: 首页与文章列表**

- 首页 intro：`.terminal-intro` 上下留白 32px，22px 等宽，prompt 橙色
- `.recent-post-item`：无卡片、无阴影、无圆角，1px 分隔线
- 标题 15px `#d0d0d0`，日期 12px `#888`，摘要 13px `#999`
- 分页 13px `#888`

- [ ] **Step 4: 侧栏、TOC、右悬浮按钮**

- `#aside-content .card-widget`：无圆角、1px 边框、`#080808`
- 非文章页隐藏 aside，文章页只显示（已验证 `#post` 与 `#aside-content` 是 `#content-inner` 下的兄弟节点）：

```css
#content-inner > #aside-content { display: none; }
#content-inner > #post ~ #aside-content { display: block; }
```

- 文章页只显示 `#card-toc`；隐藏其他空 widget
- 删除 `#rightside { display:none !important; }`
- 隐藏 `#hide-aside-btn`、`#rightside-config-hide`
- 保留 `#mobile-toc-button`、`#go-up`，按钮 35×35、无圆角、1px 边框
- `.toc-link` 12px `#888`；active 橙色背景 + `#050505` 文字

- [ ] **Step 5: 页面样式**

- `Tags` 标签云：方角、1px 边框、11–12px
- `Links` `.flink-list-item`：取消 float、全宽、无圆角、无阴影、底部分隔线；图标 28px 方角；名称 14px，描述 12px `#888`
- `Archives` 时间线：12–13px，分隔线 `#1a1a1a`
- `.category-lists:empty::before { content: "// 暂无分类"; color: var(--muted); }`
- About 页面：正文最大 72ch，标题/段落沿用全局
- `.terminal-404` 与 `.skip-link` 的基础样式

- [ ] **Step 6: 构建验证**

Run:

```bash
npx hexo clean && npx hexo generate
```

Expected: 退出码 0；`public/css/brutalist.css` 包含 `@font-face`，且不再包含 `#rightside{display:none}`。

---

### Task 3: 首页 intro、About、404

**Files:**
- Modify: `scripts/inject-register.js`
- Create: `source/about/index.md`
- Create: `source/404.html`

**Interfaces:**
- Consumes: Task 2 的 `.terminal-intro`、`.terminal-404`、`.skip-link` 样式。
- Produces: 首页 `<section class="terminal-intro">`；`/about/`；`/404.html`。

- [ ] **Step 1: 注入 skip link 与首页 intro**

在 `scripts/inject-register.js` 中：

- 注册 `body_begin`：`<a class="skip-link" href="#content-inner">跳到正文</a>`
- 注册 `after_render:html`：仅当 `data.path === 'index.html'`（或等价首页判断）时，在 `#recent-posts` 开标签后插入（不能插入为兄弟节点，否则会被 flex 排成两列）：

```html
<section class="terminal-intro">
  <p class="cmd"><span class="prompt">$</span> whoami</p>
  <p class="out">Zed — reading, writing, coding</p>
  <p class="cmd"><span class="prompt">$</span> ls -la posts</p>
</section>
```

- [ ] **Step 2: 新增 About 页面**

`source/about/index.md`：

```markdown
---
title: About
date: 2026-12-12 10:00:00
---

Reading, writing, and coding.

- GitHub: <https://github.com/ze-d>
- Blog: <https://ze-d.github.io>
```

- [ ] **Step 3: 新增独立 404 页面**

`source/404.html`：完整 HTML 文档，`<html lang="zh-CN">`，引用 `/css/brutalist.css`，内容包含：

```text
$ cd /
bash: cd: /: No such file or directory
$ cd ~
```

并提供 `<a href="/">← back to home</a>`。

- [ ] **Step 4: 构建并检查**

Run:

```bash
npx hexo clean && npx hexo generate
grep -c 'terminal-intro' public/index.html
test -f public/about/index.html && echo about-ok
test -f public/404.html && echo 404-ok
```

Expected: 首页 intro 计数 ≥ 1；`about-ok`；`404-ok`。

---

### Task 4: 文章页、代码块与可读性

**Files:**
- Modify: `source/css/brutalist.css`

**Interfaces:**
- Consumes: 无新增外部接口；只覆盖主题现有类名。

- [ ] **Step 1: 修正文章页选择器优先级**

用与主题同级或更高的选择器覆盖：

- `body #post-info .post-title` → 24px / 1.35
- `body #post-info #post-meta`、`body #post-info #post-meta a` → 12px `#888`
- `body #page-header #site-title` → 15px
- `body #article-container h1/h2/h3` → 20/17/15px
- 正文段落 15px、`#bbb`、段间距 0.9em；正文最大 `72ch`

- [ ] **Step 2: 代码块与工具栏**

- 恢复 `.highlight-tools`、`.copy-button` 显示；样式无圆角、细边框
- 语言标签 11px `#888`
- 代码 13px/1.6，背景 `#080808`，左侧 2px 橙色边线
- 覆盖语法颜色：注释 `#777`、关键字/操作符橙色、字符串 `#d0d0d0`、数字 `#999`、函数/标签 `#e0e0e0`
- `pre`、`table` 允许横向滚动

- [ ] **Step 3: 文章附属组件**

- `post-copyright`：单行/极简，1px 边框，12px `#888`
- `related-posts`、`post-nav`：12–13px，分隔线一致
- `headerlink`：默认 `#555`，hover 橙色
- 图片 `max-width:100%; height:auto`，边框 1px `#1a1a1a`
- 引用块、表格、列表沿用现有橙色左边线与细边框

- [ ] **Step 4: 可访问性**

- `:focus-visible` 1px 橙色 outline，offset 3px
- `::selection` 橙色背景 + 深色文字
- `@media (prefers-reduced-motion: reduce)` 关闭 transition/animation
- `.skip-link` 默认移出屏幕，聚焦时显示

- [ ] **Step 5: 响应式**

在 `768px` 与 `480px` 断点：

- 正文 15px，文章标题 20px，h2 16px
- 内容左右 padding ≥ 16px
- 非文章页隐藏 aside；文章页 TOC 用浮层
- 代码块/表格横向滚动
- 顶栏与页脚字号 12–13px

- [ ] **Step 6: 构建与 CSS 检查**

代码工具栏由 `themes/butterfly/source/js/main.js` 在浏览器端注入，不会出现在生成 HTML 中；检查配置与 CSS 即可。

Run:

```bash
npx hexo clean && npx hexo generate
grep -c '@media' public/css/brutalist.css
grep -c 'focus-visible' public/css/brutalist.css
grep -c 'prefers-reduced-motion' public/css/brutalist.css
grep -c 'figure.highlight .highlight-tools' public/css/brutalist.css
grep -A10 '^code_blocks:' themes/butterfly/_config.yml | grep -E 'copy|language'
```

Expected: `@media` ≥ 2；`focus-visible` ≥ 1；`prefers-reduced-motion` ≥ 1；工具栏 CSS 存在；`copy: true` 与 `language: true`。

---

### Task 5: 全站验证与收尾

**Files:**
- Modify: `README.md`（仅在命令/结构变化时同步）

- [ ] **Step 1: 全量构建**

Run: `npx hexo clean && npx hexo generate`

Expected: 退出码 0，无 duplicate/error。

- [ ] **Step 2: 页面与资源检查**

Run:

```bash
for p in index.html 2025/03/15/Hexo新建个人博客/index.html tags/index.html archives/index.html links/index.html categories/index.html about/index.html 404.html; do
  test -f "public/$p" && echo "ok $p" || echo "MISSING $p"
done
grep -rl 'bkground.png\|asuka.jpg' public || echo 'no removed images referenced'
grep -o 'og:image" content="[^"]*"' public/index.html | head -1
```

Expected: 全部 `ok`；无被删图片引用；OG 图指向 `/img/og.png`。

- [ ] **Step 3: 本地链接检查**

Run the Python link checker from the spec audit:

```bash
python -I - <<'PY'
import re, urllib.parse, pathlib
root=pathlib.Path('public'); pat=re.compile(r'(?:href|src)="(/[^"#?]*)"'); missing=set()
for f in root.rglob('*.html'):
    for ref in pat.findall(f.read_text(encoding='utf-8',errors='ignore')):
        if ref.startswith('//'): continue
        t=root/urllib.parse.unquote(ref).lstrip('/')
        if t.is_dir(): t=t/'index.html'
        if not t.exists(): missing.add(ref)
print('PASS local refs' if not missing else f'FAIL {sorted(missing)}')
PY
```

Expected: `PASS local refs`。

- [ ] **Step 4: 重量与移动端检查**

Run:

```bash
du -sh public
ls -lh public/img
grep -c 'mobile-toc-button' public/index.html
grep -c '#rightside{display:none' public/css/brutalist.css || true
```

Expected: 页面总重量相对删除 5.4MB 背景后明显下降；移动目录按钮存在；不存在整体隐藏 `#rightside` 的规则。

- [ ] **Step 5: 更新 README**

若导航、构建命令或资源目录有变化，更新 `README.md` 对应段落。

- [ ] **Step 6: 汇总改动**

Run: `git status --short` 与 `git diff --stat`，把变更清单交给用户，等待是否提交/推送/部署的指示。

---

## 备注

- 本计划不包含自动截图；视觉最终确认由用户在本地 `npx hexo server` 或线上页面完成。
- 如果首页过滤器的 `data.path` 判断在 Hexo 7.3 下不可靠，退回 `data.page.__index` 或对 `id="recent-posts"` 的 HTML 匹配，并在计划执行记录中注明。
- 所有提交（若用户确认）按任务拆分，便于回滚。
