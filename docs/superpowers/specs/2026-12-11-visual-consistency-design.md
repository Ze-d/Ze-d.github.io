# 视觉一致性优化（第一轮）设计

- **日期**：2026-12-11
- **状态**：待确认
- **范围**：修复此前审计出的 8 项结构 / 可读性问题
- **不包含**：完整的视觉风格重设计（下一轮）

## 1. 背景

当前博客是 Hexo 7 + Butterfly 5.3.5，使用 `source/css/brutalist.css` 做暗色终端风格覆盖。
审计发现，主要问题不是配色，而是 **Butterfly 默认结构仍在、覆盖不完整、字体与可读性不足**：

1. 首屏被 100vh 大图和 5.4MB 背景图占据
2. 侧栏头像、公告、归档/标签/最近文章/站点信息等默认组件仍在
3. CSS 覆盖存在优先级漏洞，部分字号/颜色实际未生效
4. 没有真正加载等宽字体，也没有中文 fallback
5. 元信息 10px、低对比度，且没有响应式规则
6. 代码块隐藏了复制/语言标签，语法高亮配色与终端风格冲突
7. 分类页为空、友链仍是默认圆角卡片、没有 404，首页只有 1 篇文章时很空
8. `#rightside` 被整体隐藏，移动端目录和回到顶部一起消失

## 2. 目标

- 首屏不再出现全屏大图，终端风格从第一屏开始
- 移除与极简终端冲突的默认组件，保留必要的目录/回到顶部/版权
- 所有视觉覆盖在真实页面上生效，不依赖碰运气
- 字体、字号、对比度达到可读性要求（小字 ≥ 4.5:1）
- 移动端可用：目录、回到顶部、代码横向滚动、字号合理
- 补齐 404、友链、分类空状态、首页简介
- 控制页面重量：删除 5.4MB 背景图和头像图

## 3. 非目标

- 不改变 brutalist 终端的整体方向
- 本轮保留橙色强调色 `#f97316`；是否改纯黑白留到视觉轮
- 不做中文等宽字体子集（先自托管拉丁等宽 + 系统中文字体）
- 不引入新的 Hexo 插件或前端框架
- 不修改 `themes/butterfly/` 下的 Pug/Styl 源文件
- 不重写文章内容

## 4. 方案选择

- **A. 极简单栏 + 最小目录（已选）**：移除大图/头像/侧栏卡片，单栏内容，文章页保留窄 TOC；最彻底地解决第 1、2、7、8 项。
- B. 保留侧栏只去装饰：信息更多，但首页仍被侧栏分走注意力。
- C. 只修 bug 不动结构：风险最低，但第 1、2、7 项基本未解决。

## 5. 设计

### 5.1 页面骨架

**全局 Header**

- 去掉 100vh 头图和页面背景图
- 顶栏：站点名 + 纯文字导航 `Posts / Tags / Archives / Links / About`
- 顶栏高度约 56–60px，底部 1px 边框
- 站点副标题或简介移到首页 intro 区

**首页**

- 顶部注入一段终端式简介（仅首页第一页）：

```text
$ whoami
Zed — reading, writing, coding

$ ls -la posts
```

- 下面是文章列表：标题 + 日期，1px 分隔线，无卡片、无封面
- 只有 1 篇文章时，intro 区提供视觉重量，不再显得空

**文章页**

- 单栏正文，正文区域最大约 `72ch`
- 桌面端保留一个窄 TOC 侧栏（约 220px，仅目录，无卡片）
- 移动端使用主题自带的浮动目录按钮，目录以浮层展示
- 保留：文章标题/元信息、正文、代码块、上一篇/下一篇、相关文章、极简版权行
- 移除：分享、右侧栏多余按钮、头像、公告、站点信息卡片

**其他页面**

- `Tags`：保留标签云，改为方角、细边框
- `Archives`：保留时间线，按同一套排版收敛
- `Links`：把默认圆角卡片改成终端式文字列表（名称 — 描述，右侧外链标记）
- `Categories`：没有分类时显示 `// 暂无分类`
- `About`：新增一个简短的个人介绍页
- `404`：新增独立终端风格 404 页面

### 5.2 组件取舍

| 组件 | 处理 |
| --- | --- |
| 首页大图 / 页面背景图 | 移除 |
| 头像（侧栏 / 移动抽屉 / OG） | 移除可见头像；OG 图单独生成 |
| card_author / announcement / recent_post / categories / tags / archives / webinfo | 关闭 |
| TOC | 保留，仅文章页 |
| 分享（sharejs） | 关闭 |
| 回到顶部 | 保留 |
| 移动端目录按钮 | 保留 |
| post_copyright | 保留，改为单行极简样式 |
| related_post / post_pagination | 保留，统一字体和间距 |
| 搜索 | 继续关闭（只有 1 篇文章，本轮不引入） |

### 5.3 字体与排版

**字体**

- 自托管 JetBrains Mono 400 / 600（Latin woff2，约 21KB/个，OFL 许可）
- 字体栈：

```css
"JetBrains Mono", "Cascadia Code", "Sarasa Mono SC",
"Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", monospace
```

- 中文继续使用系统字体，不额外下载 CJK 字体
- `font-display: swap`

**字号 / 行高**

| 元素 | 桌面 | 移动 |
| --- | --- | --- |
| 正文 | 15px / 1.75 | 15px / 1.75 |
| 文章标题 | 24px / 1.35 | 20px / 1.35 |
| h2 | 17px | 16px |
| h3 | 15px | 15px |
| 元信息 | 12px | 12px |
| 摘要 | 13px | 13px |
| 代码 | 13px / 1.6 | 13px / 1.6 |
| 导航 | 13px | 13px |
| 页脚 | 12px | 12px |

**对比度**

| 用途 | 颜色 | 对 `#050505` 对比度 |
| --- | --- | --- |
| 正文 | `#bbb` | ≈ 10.6:1 |
| 次要文字 | `#888` | ≈ 5.7:1 |
| 摘要 | `#999` | ≈ 7.2:1 |
| 边框 | `#1a1a1a` | 装饰性 |
| 强调色 | `#f97316` | ≈ 7.3:1 |

不再使用 `#555` / `#666` 作为小字号正文色。

### 5.4 颜色与代码高亮

- 保留：`#050505` 背景、`#080808` 表面、`#f97316` 唯一强调色
- 代码语法收敛为「黑白灰 + 橙色」：
  - 注释：`#777`
  - 关键字 / 操作符：`#f97316`
  - 字符串：`#d0d0d0`
  - 数字：`#999`
  - 函数 / 标签：`#e0e0e0`
  - 属性：`#999`
- 恢复代码块工具栏：复制按钮、语言标签；样式为无圆角、细边框
- 保留代码块左侧 2px 橙色边线

### 5.5 响应式

- 断点：`768px`、`480px`
- 移动端：
  - 正文 15px，文章标题 20px
  - 去除多余 margin，内容左右留白 ≥ 16px
  - 代码块 `overflow-x: auto`
  - 表格允许横向滚动
  - TOC 使用浮动按钮 + 浮层
  - 保留回到顶部
- 修复 `#rightside` 被整体隐藏的问题：只隐藏 `#hide-aside-btn`，保留移动目录和回到顶部

### 5.6 可访问性

- `:focus-visible`：1px 橙色 outline，offset 3px
- `::selection`：橙色背景 + 深色文字
- `color-scheme: dark`
- `@media (prefers-reduced-motion: reduce)` 关闭动画/过渡
- 增加「跳到正文」skip link（注入到 `body_begin`）
- 标题层级保持 h1 → h2 → h3，不跳级

### 5.7 页面细节

- **首页 intro**：通过 `scripts/inject-register.js` 的 `after_render:html` 过滤器，仅在首页第一页插入，匹配 `#recent-posts` 开标签后插入（避免成为 flex 兄弟节点）
- **404**：新增 `source/404.html`，使用 `skip_render` 原样输出，链接 `brutalist.css`，内容包括 `$ cd /`、`No such file or directory` 和返回首页链接
- **About**：新增 `source/about/index.md`，导航加入 `About`
- **分类空状态**：`.category-lists:empty::before { content: "// 暂无分类"; }`
- **友链**：CSS 将 `.flink-list-item` 改为全宽列表行，去除浮动、圆角、卡片阴影
- **移动抽屉**：隐藏头像，保留菜单和站点统计

### 5.8 资源与性能

- 主题自带同名图片会合并进 `public/`：在 `source/img/` 放 1×1 占位图覆盖，并删除主题中未被引用的默认大图（不修改 Pug/Styl）
- 结果：`public/img/bkground.png` 从 5.4MB 降到 69B，`asuka.jpg` 从 130KB 降到 285B
- 保留 `favicon.ico` 和小体积错误图 `404.jpg` / `friend_404.gif`
- 新增 `source/fonts/`：JetBrains Mono 400/600 woff2 + OFL LICENSE
- 生成 `source/img/og.png`（1200×630，黑底 + 橙色 prompt + 站点名），并通过 `inject.head` 输出 `og:image`
- 关闭 sharejs 后，文章页不再请求 `social-share.min.js`

## 6. 文件改动清单

| 文件 | 操作 |
| --- | --- |
| `themes/butterfly/_config.yml` | 修改：移除大图/头像/侧栏卡片/分享；启用代码工具栏；导航改文字 |
| `source/css/brutalist.css` | 重写/扩展：字体、排版、布局、代码、页面、响应式、可访问性 |
| `scripts/inject-register.js` | 增加 skip link 和首页 intro 注入 |
| `source/fonts/*.woff2`、`LICENSE` | 新增 |
| `source/img/og.png` | 新增 |
| `source/img/bkground.png`、`asuka.jpg` | 删除 |
| `source/about/index.md` | 新增 |
| `source/404.html` | 新增（`skip_render`） |
| `_config.yml` | `skip_render` 增加 `404.html`；`inject.head` 增加 `og:image` |
| `README.md` | 若命令/结构变化，做小幅同步 |

## 7. 验证清单

- `npx hexo clean && npx hexo generate` 退出码 0
- 首页不再引用 `bkground.png` / `asuka.jpg`
- 首页出现 `$ whoami` intro；文章列表正常
- `/2025/03/15/Hexo新建个人博客/`、`/tags/`、`/archives/`、`/links/`、`/categories/`、`/about/`、`/404.html` 均可访问
- `/404.html` 返回自定义终端页面
- 所有生成页面的本地 href/src 无 404
- `#rightside` 不再 `display:none`；移动端目录按钮存在
- 代码块含复制按钮/语言标签
- `brutalist.css` 含 `@font-face`、`@media`、`:focus-visible`、`prefers-reduced-motion`
- 小字号颜色为 `#888` / `#999`，不再出现 `#555` / `#666` 作为正文色
- 页面总重量明显下降（删除 5.4MB 背景）

## 8. 风险与回滚

- 首页 intro 依赖 `<div class="recent-posts` 结构；主题升级后可能失效
- 自托管字体若加载失败，回退到系统等宽字体
- 删除侧栏卡片后，Archives/Categories 只能通过导航或直接 URL 访问；导航已加入 Archives
- 关闭 sharejs 后文章页没有分享按钮（符合极简目标）
- 回滚：所有改动在 `source` 分支的独立提交中，可按提交回退

## 9. 后续视觉轮

- 决定橙色 vs 纯黑白
- 首屏/首页的终端品牌表达（prompt、ASCII、网格、扫描线）
- 文章页的标题节奏、引用、表格、图片 caption
- OG 图与 favicon 的成套视觉
- 可选：搜索、阅读时间、系列文章
