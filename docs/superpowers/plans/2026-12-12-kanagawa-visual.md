# 第二轮视觉优化实施计划 — Kanagawa Wave

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** 将博客切换为 Kanagawa Wave 配色，首页文章改为表面卡片，Archives 改为对齐的终端列表，修复移动端摘要溢出。

**Architecture:** 只改 `source/css/brutalist.css` 与少量主题配置；复用第一轮结构、字体和页面。颜色统一收敛到 CSS token，避免散落硬编码。

**Tech Stack:** Hexo 7.3、Butterfly 5.3.5、CSS、Python/PIL（OG 图）

**Spec:** `docs/superpowers/specs/2026-12-12-kanagawa-visual-design.md`

## Global Constraints

- 使用 Kanagawa Wave 官方色值；正文 `#DCD7BA`，次要文字 `#C8C093`，强调 `#FF9E3B`
- 不修改 Butterfly Pug/Styl；不引入新插件
- 保留第一轮的单栏布局、最小 TOC、字体与 404/About
- 首页卡片 A、Archives 列表 A
- 未得到用户明确指示前不 push/deploy

## Task 1: Kanagawa token 与全局颜色迁移

**Files:** `source/css/brutalist.css`, `themes/butterfly/_config.yml`, `source/img/og.png`

- [ ] 重写 `:root` / `[data-theme='dark']` token：bg `#1F1F28`、bg-deep `#1A1A22`、surface `#2A2A37`、surface-2 `#363646`、border `#363646`、border-strong `#54546D`、text `#DCD7BA`、text-strong `#F2ECBC`、muted `#C8C093`、dim `#727169`、accent `#FF9E3B`、info `#7E9CD8`、code-bg `#16161D`
- [ ] 将散落颜色替换为 token：`#050505→--bg`、`#080808→--surface`、`#1a1a1a→--border`、`#e0e0e0→--text-strong`、`#2a2a2a→--border-strong`、`#888/#999→--muted`、`#555/#666/#777→--dim`、`#bbb→--text`、`#f97316→--accent`、`#0b0b0b→--surface-2`
- [ ] 代码相关背景改为 `--code-bg`：`pre`、`figure.highlight`、`.code`、`.gutter`；工具栏用 `--surface-2`
- [ ] 顶栏 / 移动抽屉用 `--bg-deep`；页面 / 内容用 `--bg`
- [ ] `theme_color.enable: true`，`meta_theme_color_light/dark: "#1F1F28"`
- [ ] 重新生成 `source/img/og.png`（Kanagawa 背景/强调/文字色）
- [ ] 构建：`npx hexo clean && npx hexo generate`，退出码 0

## Task 2: 首页卡片与移动端摘要

**Files:** `source/css/brutalist.css`

- [ ] `.recent-post-item`：surface 背景、1px border、18×20 padding、方角、12px 间距；hover surface-2 + accent 边框
- [ ] 标题 16px + 橙色 `>` 前缀；日期 12px muted；摘要 13px muted
- [ ] 摘要强制 `white-space: normal`，2 行 clamp；`<=480px` 3 行
- [ ] 只有一页时隐藏分页数字（`:only-child` + `:empty`）
- [ ] 构建并截图首页（1440 / 390）

## Task 3: Archives 终端列表

**Files:** `source/css/brutalist.css`

- [ ] 去掉 `.article-sort` 左边线、标题圆点/竖线、item 圆点
- [ ] `.article-sort-item` 改为 block 行，底部分隔线
- [ ] `.article-sort-item-info` 改为 `grid-template-columns:110px 1fr`
- [ ] 年份 13px muted；日期 12px muted；标题 15px text，hover accent
- [ ] 移动端改为上下排列
- [ ] 构建并截图 Archives

## Task 4: 验证

- [ ] `npx hexo clean && npx hexo generate` 退出码 0
- [ ] 本地链接检查 0 缺失
- [ ] grep 确认无 `#050505` / `#f97316` / `#aadafa` / `#49b1f5` 残留（token 定义除外）
- [ ] Chrome headless 截图首页/Archives/移动端，人工检查分块/对齐/溢出
- [ ] 汇总变更，等待是否提交/推送/部署

## Verification Commands

```bash
npx hexo clean && npx hexo generate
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
grep -nE '#050505|#f97316|#aadafa|#49b1f5' source/css/brutalist.css || echo 'no legacy colors'
```
