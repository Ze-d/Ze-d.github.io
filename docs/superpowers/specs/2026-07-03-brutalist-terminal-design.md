# Brutalist Terminal — 博客视觉重设计

**日期**: 2026-07-03
**状态**: 设计中
**技术栈**: Hexo 7.3 + Butterfly 5.3.5 + Stylus

---

## 1. 设计目标

将博客从 Butterfly 默认的卡片式蓝色主题，改造为**暗色极简终端风格**，
打造一个高度差异化、程序员气质浓郁的技术博客。

## 2. 设计决策

### 2.1 配色：纯黑白灰

- 背景: `#0a0a0a` (深黑)
- 卡片/代码区: `#0f0f0f` ~ `#141414`
- 边框/分隔: `#1a1a1a` ~ `#222`
- 主文字: `#e0e0e0` ~ `#f0f0f0`
- 次要文字: `#888` ~ `#999`
- 三级文字: `#555` ~ `#666`
- 四级文字: `#444`
- **无彩色点缀** — 不保留 Butterfly 默认蓝 `#49B1F5`

### 2.2 暗色模式

- 暗色为唯一模式，移除亮色/暗色切换功能
- CSS 变量直接在 `:root` 定义暗色值，不再需要 `[data-theme="dark"]` 选择器

### 2.3 字体：全等宽

- 正文字体: `JetBrains Mono`, `Cascadia Code`, `Fira Code`, `Courier New`, monospace
- 代码字体: 同正文字体
- 字号体系:
  - 站点标题: `14px`
  - 文章标题: `15px` (首页) / `18px` (文章页)
  - 正文: `13px`
  - 辅助文字: `11px`
  - 代码: `12px`
- 行高: `1.8` (正文) / `1.6` (代码)

### 2.4 首页布局：极简列表

- 顶部: 站点标题 + 导航链接（Posts / Tags / Links）
- 副标题区域: "TECHNICAL WRITING" 标签 + 站点描述
- 文章列表: 纯文字，每行 `标题 — 日期`，用 `1px solid #1a1a1a` 细线分隔
- 无卡片、无封面图、无摘要
- 分页: 底部简洁的 `← Older / Newer →`

### 2.5 文章内页

- 标题区: 分类标签 + 日期 + 文章标题
- 正文排版: 全等宽，舒适行高
- 代码块: 极简左侧细线 (`border-left: 2px solid #333`) + 文件路径标签
- 引用块: 左侧细线 + 稍深背景
- 标题 (h2/h3): 大写字母间距，无装饰

### 2.6 导航与页脚

- 顶部导航: 纯文字链接，无背景、无边框
- 页脚: 极简版权信息 `© 2019–2026 Zed`
- 移除社交分享按钮、右下角浮动按钮等装饰性元素

---

## 3. 实现策略

### 3.1 原则

- **不修改 Butterfly 主题文件** — 保证主题可升级
- 利用 Hexo 的 `inject` 机制注入自定义 CSS
- 通过 CSS 变量覆盖和选择器优先级覆盖默认样式

### 3.2 文件规划

```
source/
  _data/
    styles.styl          # 自定义样式主文件（通过 inject 引入）
  css/
    brutalist/
      variables.styl     # CSS 变量覆盖（配色、字体、间距）
      typography.styl    # 字体与排版
      layout.styl        # 首页列表布局
      post.styl          # 文章内页样式
      code.styl          # 代码块样式
      nav-footer.styl    # 导航和页脚
```

或使用单文件方案：

```
source/css/custom.css    # 纯 CSS，通过 inject 注入
```

### 3.3 配置修改

**根目录 `_config.yml`**：
- 启用 `inject.head` 引入自定义 CSS
- 考虑禁用 highlight.js（若使用纯 CSS 代码高亮）

**主题 `_config.yml`**：
- `darkmode.enable: false` — 或保留但仅设暗色值
- `avatar.enable: false` — 移除头像
- `social` 相关设置清空或最小化
- `rightside.enable: false` — 移除右下角浮动
- `footer.owner.since: 2019`

### 3.4 关键 CSS 覆盖点

Butterfly 的核心样式变量定义在 `themes/butterfly/source/css/var.styl`，需要覆盖：

- `--global-font-size` → `13px`
- `--global-bg` → `#0a0a0a`
- `--font-color` → `#e0e0e0`
- `--card-bg` → `#0f0f0f`
- `--theme-color` → 移除（不设置强调色）
- 字体栈 → 全等宽

---

## 4. 技术风险

| 风险 | 影响 | 缓解措施 |
|------|------|----------|
| Butterfly 升级后 CSS 类名变化 | 自定义样式失效 | 用语义化选择器，避免依赖内部类名 |
| 全等宽字体在 Windows 上回退体验差 | 中文显示问题 | 在 font-family 末尾保留 `monospace` 通用回退 |
| 纯黑白灰下链接可点击性不明显 | 可用性下降 | 用下划线或字体粗细区分链接 |

---

## 5. 验收标准

- [ ] 首页呈现极简文字列表，无卡片、无封面图
- [ ] 全局暗色背景 `#0a0a0a`，无亮色元素
- [ ] 全局等宽字体生效
- [ ] 代码块为左侧细线风格
- [ ] 无蓝色 `#49B1F5` 残留
- [ ] 移动端可读性良好
- [ ] `hexo generate` 构建无报错
- [ ] Butterfly 主题文件未被修改
