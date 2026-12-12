# Zed's Blog

个人技术博客，基于 **Hexo 7.3 + Butterfly 5.3.5**，使用暗色极简终端（Brutalist Terminal）风格。

- 线上地址：<https://ze-d.github.io>
- 源文件分支：`source`
- 静态发布分支：`main`

本 README 基于 [《Hexo新建个人博客》](https://ze-d.github.io/2025/03/15/Hexo新建个人博客/) 整理，覆盖博客的日常写作、构建、发布与协作流程。

## 1. 仓库结构

仓库用两个分支分离「源文件」与「构建产物」：

| 分支 | 内容 | 说明 |
| --- | --- | --- |
| `source` | Hexo 工程：`_config.yml`、`themes/`、`source/`、`scripts/`、`docs/` | **日常编辑在这里**，也是仓库默认分支 |
| `main` | `hexo generate` 生成的静态站点 | GitHub Pages 从这里发布，不要手工修改 |

> `hexo deploy` 会重新生成并 force push 到 `main`，对 `main` 的手工改动会被覆盖。

### 关键目录

```text
.
├── _config.yml                  # 站点配置（URL、语言、permalink、deploy）
├── package.json                 # Hexo 与插件依赖
├── scripts/
│   └── inject-register.js       # 把 _config.yml 的 inject 注册到 Hexo
├── source/
│   ├── _posts/                  # 文章
│   ├── _data/link.yml           # 友链数据
│   ├── css/brutalist.css        # 自定义终端风格样式
│   ├── fonts/                   # 自托管 JetBrains Mono（OFL）
│   ├── img/                     # 站点图片（输出到 /img/）
│   ├── tags/index.md            # 标签页
│   ├── categories/index.md      # 分类页
│   ├── links/index.md           # 友链页
│   ├── about/index.md           # 关于页
│   └── 404.html                 # 独立终端风格 404 页面
├── themes/butterfly/            # Butterfly 主题（vendored，不带嵌套 .git）
└── docs/superpowers/            # 设计与实施记录
```

## 2. 环境准备

需要：

- Node.js（当前验证版本 v22）
- Git
- 可访问 GitHub 的 SSH key 或 HTTPS 凭据

首次拉取源文件：

```bash
git clone -b source https://github.com/Ze-d/Ze-d.github.io.git
cd Ze-d.github.io
npm install
```

使用 SSH：

```bash
git clone -b source git@github.com:Ze-d/Ze-d.github.io.git
```

## 3. 新建与编辑文章

```bash
npx hexo new post "文章标题"
```

文章位于 `source/_posts/`，front-matter 示例：

```yaml
---
title: 文章标题
date: 2026-12-11 10:00:00
tags: [code, dev]
---
```

如需固定 URL（例如重命名文件后保持旧链接可用），在 front-matter 增加：

```yaml
permalink: /2025/05/28/文章标题/
```

默认 permalink 为 `:year/:month/:day/:title/`。其中 `:title` 取**文件名**（slug），不是 front-matter 里的 `title`；因此重命名文件会改变 URL。

## 4. 本地预览

```bash
npx hexo clean
npx hexo generate
npx hexo server
```

打开 <http://localhost:4000>。只写作、不发布时，停留在 `source` 分支即可。

## 5. 站点配置

- **站点**：`_config.yml`
  - `url`：`https://ze-d.github.io`
  - `language`：`zh-CN`
  - `permalink`：`:year/:month/:day/:title/`
  - `deploy`：推送到 `main`
- **主题**：`themes/butterfly/_config.yml`
  - 默认暗色，关闭暗色切换
  - 配色：Kanagawa Wave（背景 `#1F1F28`，强调 `#FF9E3B`）
  - 导航：Posts / Tags / Archives / Links / About
  - 侧栏只保留文章页目录，关闭头像/公告/归档/标签/最近文章等卡片
  - 使用 `source/img/og.png` 作为社交分享图
- **自定义样式**：`source/css/brutalist.css`
  - 通过 `_config.yml` 的 `inject.head` 注入
  - 由 `scripts/inject-register.js` 注册到 Hexo 的 `head_end`
  - 首页 `$ whoami` 简介与 skip link 也由该脚本注入
- **图片资源**：`source/img/`，构建后对应 `/img/...`
- **友链**：`source/_data/link.yml`

## 6. 构建与发布

```bash
npx hexo clean
npx hexo generate     # 或 npx hexo g
npx hexo deploy       # 或 npx hexo d
```

部署配置：

```yaml
deploy:
  type: git
  repository: https://github.com/Ze-d/Ze-d.github.io.git
  branch: main
```

`hexo deploy` 会：

1. 清空 `.deploy_git/`
2. 把 `public/` 复制进去
3. `git add -A` 并 commit
4. force push 到 `origin/main`

发布前建议检查：

- 文章链接是否可访问
- 图片、CSS、JS 是否 404
- canonical / OG URL 是否为 `https://ze-d.github.io`

## 7. 日常更新流程

```bash
# 1. 更新源文件
git switch source
git pull

# 2. 写作或修改配置后预览
npx hexo clean && npx hexo generate && npx hexo server

# 3. 提交源文件
git add .
git commit -m "feat(post): add xxx"
git push

# 4. 发布静态站点
npx hexo deploy
```

只更新文章时，第 3、4 步都需要执行：`source` 保存源码，`main` 才是线上内容。

## 8. Git Commit 规范

本项目使用 Conventional Commits：

```text
<type>(<scope>): <subject>

<body>

<footer>
```

常用类型：

| 类型 | 用途 |
| --- | --- |
| `feat` | 新功能 / 新文章 |
| `fix` | 修复问题 |
| `docs` | 文档 |
| `style` | 格式调整 |
| `refactor` | 重构 |
| `perf` | 性能优化 |
| `test` | 测试 |
| `chore` | 构建、依赖、辅助工具 |
| `ci` | CI/CD |
| `revert` | 回滚 |

示例：

```text
feat(post): add A2A protocol notes
fix(site): correct canonical URL
docs: update blog maintenance guide
```

## 9. 常见问题

### 9.1 `hexo deploy` 后线上没变化

- 确认执行的是 `npx hexo deploy`，而不是只 `git push source`
- 确认 `_config.yml` 的 `deploy.branch` 是 `main`
- 确认 GitHub Pages 的发布分支为 `main`

### 9.2 无法 push

如果使用 deploy key，确认该 key 具有**读写权限**；只读 key 会报：

```text
ERROR: The key you are authenticating with has been marked as read only.
```

### 9.3 推送到了错误分支

确认 `source` 是默认分支，并且本地分支跟踪正确：

```bash
git checkout -b source
git push --set-upstream origin source
```

### 9.4 图片 404

图片应放在 `source/img/`，构建后路径为 `/img/<文件名>`。不要只把图片放在 `main` 分支，否则重新构建后会丢失。

### 9.5 清理依赖或构建产物

```bash
npx hexo clean
rm -rf node_modules
npm install
```

`node_modules/`、`public/`、`db.json`、`.deploy_git/` 已被 `.gitignore` 忽略，不需要提交。
