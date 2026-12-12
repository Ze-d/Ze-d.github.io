# 第二轮视觉优化 — Kanagawa Wave + 分块卡片

- **日期**：2026-12-12
- **状态**：待确认
- **范围**：整体配色、首页文章分块、Archives 对齐、移动端摘要
- **基础**：第一轮结构/可读性优化（当前工作区未提交）

## 1. 背景与目标

当前首页文章是透明背景的一行，只有 1px 底边，在纯黑背景上没有“块”的感觉；Archives 仍使用主题自带的浅蓝时间线，标题圆点、年份/文章圆点、竖线不在同一 x 轴；移动端摘要横向溢出。

目标：

1. 换用 **Kanagawa Wave** 配色，保留终端气质，同时用暖灰层次区分背景 / 表面 / 代码块。
2. 首页每篇文章改成 **表面卡片**，hover 有明确反馈。
3. Archives 改成 **终端文件列表**，去掉易错位的时间线圆点/竖线。
4. 移动端摘要限制为 3 行，不再横向溢出。

## 2. 非目标

- 不改文章内容、导航结构、字体方案
- 不引入新插件或框架
- 不修改 Butterfly 的 Pug/Styl 源文件
- 不改变上一轮的布局骨架（单栏、最小 TOC、字体、404、About）

## 3. 方案

- 配色：**Kanagawa Wave**（[官方 palette](https://github.com/rebelot/kanagawa.nvim)）
- 首页分块：**A. 表面卡片**
- Archives：**A. 终端文件列表**

## 4. 色板映射

| Token | 色值 | 用途 |
| --- | --- | --- |
| `--bg` | `#1F1F28` (sumiInk3) | 页面背景 |
| `--bg-deep` | `#1A1A22` (sumiInk2) | 顶栏 / 页脚 |
| `--surface` | `#2A2A37` (sumiInk4) | 卡片、引用、侧栏 |
| `--surface-2` | `#363646` (sumiInk5) | 卡片 hover、次级表面 |
| `--border` | `#363646` (sumiInk5) | 常规边框 |
| `--border-strong` | `#54546D` (sumiInk6) | 强调边框、分隔 |
| `--text` | `#DCD7BA` (fujiWhite) | 正文 |
| `--text-strong` | `#F2ECBC` (lotusWhite3) | 标题、加粗 |
| `--muted` | `#C8C093` (oldWhite) | 日期、次要文字、摘要 |
| `--dim` | `#727169` (fujiGray) | 图标、装饰性文字 |
| `--accent` | `#FF9E3B` (roninYellow) | prompt、hover、active |
| `--info` | `#7E9CD8` (crystalBlue) | 标签、分类、信息链接 |
| `--code-bg` | `#16161D` (sumiInk0) | 代码块背景 |

代码语法使用 Kanagawa 的有限色组：

- 注释 `#727169`
- 关键字 `#957FB8` (oniViolet)
- 字符串 `#98BB6C` (springGreen)
- 数字 `#D27E99` (sakuraPink)
- 函数 `#7E9CD8` (crystalBlue)
- 内置/属性 `#E6C384` (carpYellow)
- 标签 `#7FB4CA` (springBlue)
- 删除/错误 `#E46876` (waveRed)

`theme-color` meta 同步为 `#1F1F28`；`og.png` 用新色重生成。

## 5. 首页卡片

```text
┌─────────────────────────────────────┐  bg #1F1F28
│ Zed's Blog      Posts ... About     │  header #1A1A22
├─────────────────────────────────────┤
│ $ whoami                            │
│ Zed — reading, writing, coding      │
│ $ ls -la posts                      │
│                                     │
│ ┌─────────────────────────────────┐ │  surface #2A2A37
│ │ > Hexo新建个人博客              │ │  border #363646
│ │   2025-03-15 · personal         │ │  muted #C8C093
│ │   环境搭建…（摘要最多 2 行）    │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

- `.recent-post-item`：`background: var(--surface)`，1px `var(--border)`，padding 18×20，方角，卡片间距 12px
- hover：背景 `--surface-2`，边框 `--accent`
- 标题前加橙色 `>` 前缀；标题 16px
- 日期 12px `--muted`；摘要 13px `--muted`，最多 2 行
- 移动端卡片 padding 16px，摘要 3 行
- 只有一页时隐藏分页数字，避免孤立的 “1” 方块

## 6. Archives 列表

```text
全部文章 — 1
────────────────────────────
2025
2025-03-15   Hexo新建个人博客
────────────────────────────
```

- 移除 `.article-sort` 的左边线、`.article-sort-title` 的圆点/竖线、`.article-sort-item:before` 圆点
- 年份作为分组标题：13px `--muted`，上方 20px 间距
- 每条文章：`display:grid; grid-template-columns:110px 1fr;`
  - 日期 12px `--muted`
  - 标题 15px `--text`，hover `--accent`
  - 1px 底部分隔线
- 移动端改为上下排列：日期在上，标题在下

## 7. 移动端摘要

强制覆盖主题的省略行为：

```css
body #recent-posts .recent-post-item > .recent-post-info > .content {
  display: -webkit-box !important;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  white-space: normal !important;
}
```

`<=480px` 时 `-webkit-line-clamp: 3`。

## 8. 文件改动

| 文件 | 操作 |
| --- | --- |
| `source/css/brutalist.css` | 色板 token、硬编码颜色替换、首页卡片、Archives 列表、移动端摘要 |
| `themes/butterfly/_config.yml` | 设置 `theme_color` meta 为 `#1F1F28`（只启用 meta 字段） |
| `source/img/og.png` | 用 Kanagawa 色重新生成 |
| `README.md` | 可选：补充配色说明 |

所有旧的 `#050505/#080808/#bbb/#888/#f97316` 等散落颜色统一收敛到 token，避免遗漏。

## 9. 验证

- `npx hexo clean && npx hexo generate` 退出码 0
- Chrome headless 截图：首页（1440）、Archives（1440）、首页（390）
- 首页文章卡片有表面色 + 边框，hover 后边框变橙（截图/静态 CSS 检查）
- Archives 日期与标题在同一 grid 列，无蓝色时间线残留
- 移动端摘要无横向溢出
- 本地链接检查 0 缺失
- 对比度：正文 `#DCD7BA` / `#1F1F28`、次要文字 `#C8C093` / `#1F1F28` 均 ≥ 4.5:1
- 无残留 `#f97316`、`#050505` 等旧色（token 定义除外）

## 10. 风险与回滚

- Kanagawa 色板在低亮度屏幕上可能偏灰；正文使用 fujiWhite，次要文字使用 oldWhite，避免 fujiGray 用于小字
- 硬编码颜色替换可能遗漏：用颜色清单 grep 复查
- 本轮叠加在第一轮未提交改动之上；提交策略在实施完成后单独确认
