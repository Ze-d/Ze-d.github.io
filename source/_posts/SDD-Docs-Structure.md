---
title: SDD项目文档结构
date: 2026-06-17 11:06:56
tags: [vibe-coding]
permalink: /2026/06/17/SDD项目文档结构/
---

 **工程实践 + SDD/Spec-Driven Development** 的 `docs/` 目录参考。核心原则是：

> **SDD 不是把所有聊天记录都保存下来，而是把“需求、设计、任务、决策、验证结果”保存为后续开发和 AI 编程的上下文源。**



Kiro 的 spec 流程通常围绕 `requirements.md`、`design.md`、`tasks.md` 三类文档展开，并会把这些 spec 文件作为上下文使用；GitHub Spec Kit 也强调从高层需求、规格说明、实现计划到生产级实现的阶段化流程。Martin Fowler 对 SDD 的总结里也强调：规格不仅是开发前文档，还应在任务完成后继续保留，作为后续演进和维护的锚点。([Kiro](https://kiro.dev/docs/specs/?utm_source=chatgpt.com))

------

# 一、推荐的 `docs/` 目录结构

项目中的文档主要给三类人查看：1.项目开发者；2.协助工作的AI；3.项目使用者。从项目发展的角度就有：设计，架构，需求，开发，测试等多个阶段。

针对这些场景和角色，推荐使用下面的文档目录，在必要的时候也应该缩减文档范围。

```text
docs/
├── 00_project/
│   ├── vision.md
│   ├── scope.md
│   ├── roadmap.md
│   └── glossary.md
│
├── 01_specs/
│   ├── feature-template/
│   │   ├── requirements.md
│   │   ├── design.md
│   │   ├── tasks.md
│   │   ├── acceptance.md
│   │   └── changelog.md
│   │
│   └── example-feature/
│       ├── requirements.md
│       ├── design.md
│       ├── tasks.md
│       ├── acceptance.md
│       └── changelog.md
│
├── 02_architecture/
│   ├── system-overview.md
│   ├── module-map.md
│   ├── data-flow.md
│   ├── api-contracts.md
│   ├── database-schema.md
│   ├── state-management.md
│   └── security-model.md
│
├── 03_decisions/
│   ├── ADR-0001-tech-stack.md
│   ├── ADR-0002-database-choice.md
│   └── ADR-0003-agent-workflow.md
│
├── 04_development/
│   ├── setup.md
│   ├── commands.md
│   ├── coding-standards.md
│   ├── git-workflow.md
│   ├── env-vars.md
│   └── contribution-guide.md
│
├── 05_testing/
│   ├── test-strategy.md
│   ├── test-cases.md
│   ├── regression-checklist.md
│   └── evaluation-metrics.md
│
├── 06_operations/
│   ├── deployment.md
│   ├── release-process.md
│   ├── logging-observability.md
│   └── troubleshooting.md
│
├── 07_research/
│   ├── references.md
│   ├── competitor-analysis.md
│   ├── experiment-log.md
│   └── idea-backlog.md
│
├── 08_meetings/
│   └── 2026-06-17-discussion.md
│
├── 09_assets/
│   ├── diagrams/
│   └── images/
│
└── archive/
    └── deprecated-docs/
```

------

# 二、最重要的是 `01_specs/`

在 SDD 里，`01_specs/` 是核心目录。你可以理解为：

> 每一个功能，都应该有自己的“小型开发合同”。

例如你做一个 DeepResearch Agent 项目，可以这样：

```text
docs/01_specs/
├── planner-module/
│   ├── requirements.md
│   ├── design.md
│   ├── tasks.md
│   ├── acceptance.md
│   └── changelog.md
│
├── researcher-module/
│   ├── requirements.md
│   ├── design.md
│   ├── tasks.md
│   ├── acceptance.md
│   └── changelog.md
│
├── critique-module/
│   ├── requirements.md
│   ├── design.md
│   ├── tasks.md
│   ├── acceptance.md
│   └── changelog.md
│
└── report-export/
    ├── requirements.md
    ├── design.md
    ├── tasks.md
    ├── acceptance.md
    └── changelog.md
```

每个功能目录下面，我建议至少保留这 5 个文件。

------

## 1. `requirements.md`：需求文档

保存这个功能要解决什么问题。

应该写：

```md
# Requirements

## Background
为什么需要这个功能？

## User Story
作为【用户】，我希望【做什么】，以便【达到什么效果】。

## Functional Requirements
- FR-001: 系统应当……
- FR-002: 系统应当……

## Non-functional Requirements
- 性能：
- 安全：
- 可维护性：
- 兼容性：

## Out of Scope
本阶段不做什么？
```

不要写成空泛的“做一个很强大的功能”。要写清楚边界。

------

## 2. `design.md`：设计文档

保存实现方案。

应该写：

```md
# Design

## Overview
这个功能整体怎么实现？

## Architecture
涉及哪些模块？

## Data Flow
输入是什么？
经过哪些处理？
输出是什么？

## Interface
函数接口 / API 接口 / 类接口是什么？

## Storage
是否需要数据库？
数据结构是什么？

## Error Handling
失败时怎么处理？

## Alternatives
考虑过哪些方案？
为什么没有选？
```

这个文件对 AI 编程非常关键。你让 Codex、Claude Code、Cursor、Kiro 执行任务时，它们最需要看的就是这个。

------

## 3. `tasks.md`：任务拆解文档

保存可执行的任务列表。

应该写成 checklist：

```md
# Tasks

## Phase 1: 基础结构
- [ ] 创建 planner 模块目录
- [ ] 定义 PlannerInput / PlannerOutput 数据结构
- [ ] 实现基础 plan 生成逻辑

## Phase 2: 核心逻辑
- [ ] 接入 LLM client
- [ ] 添加 prompt template
- [ ] 添加异常处理

## Phase 3: 测试
- [ ] 添加单元测试
- [ ] 添加集成测试
- [ ] 添加失败场景测试

## Phase 4: 文档
- [ ] 更新 README
- [ ] 更新 API 文档
```

任务要能被 AI 或你自己直接执行，避免写成“优化模块”“完善功能”这种不可执行描述。

------

## 4. `acceptance.md`：验收标准

保存“怎样算完成”。

这是很多人 SDD 做不好的地方。没有验收标准，AI 写完代码后你很难判断是否真的完成。

示例：

```md
# Acceptance Criteria

## Functional Acceptance
- [ ] 用户输入 research topic 后，系统能够生成 research plan
- [ ] plan 至少包含 background、search questions、source strategy、expected output
- [ ] 当 LLM 调用失败时，系统返回明确错误信息

## Test Acceptance
- [ ] `pytest tests/test_planner.py` 通过
- [ ] 至少覆盖正常输入、空输入、超长输入三类场景

## Manual Acceptance
- [ ] 使用示例 topic 能生成结构化 plan
- [ ] 输出格式稳定，能够进入下一阶段 researcher
```

------

## 5. `changelog.md`：功能变更记录

保存这个功能后续改了什么。

```md
# Changelog

## 2026-06-17
- 初始化 planner 模块设计
- 明确 PlannerInput / PlannerOutput
- 增加失败重试逻辑

## 2026-06-20
- 修改 plan 输出格式
- 增加 citation requirement 字段
```

------

# 三、`02_architecture/`：保存全局架构，不要和功能 spec 混在一起

`01_specs/` 是功能级文档，`02_architecture/` 是项目级文档。

建议保存：

```text
02_architecture/
├── system-overview.md
├── module-map.md
├── data-flow.md
├── api-contracts.md
├── database-schema.md
├── state-management.md
└── security-model.md
```

## 推荐内容

### `system-overview.md`

写系统整体做什么：

```md
# System Overview

## Purpose
本项目用于……

## Main Workflow
User Input
↓
Planner
↓
Researcher
↓
Summarizer
↓
Critique
↓
Final Report

## Main Components
- Web API
- Agent Workflow
- LLM Client
- Tool Layer
- Storage Layer
```

### `module-map.md`

写模块关系：

```md
# Module Map

## Backend
- app/api: API 入口
- app/agents: Agent 逻辑
- app/tools: 工具调用
- app/core: 配置、日志、异常处理
- app/storage: 数据持久化

## Frontend
- pages
- components
- stores
```

### `data-flow.md`

写数据如何流动：

```md
# Data Flow

User Query
↓
Request Validation
↓
Planner Agent
↓
Search Tool
↓
Research Memory
↓
Summary Agent
↓
Critique Agent
↓
Report Export
```

这个文件对排查业务链路非常有帮助，尤其适合你之前提到的“对业务链路缺乏掌控”的问题。

------

# 四、`03_decisions/`：保存 ADR，记录为什么这么选

ADR = Architecture Decision Record，架构决策记录。

它解决的问题是：

> 以后你忘了为什么选 LangGraph、为什么用 SQLite、为什么不用 CrewAI，可以回来查。

示例：

```text
03_decisions/
├── ADR-0001-use-langgraph.md
├── ADR-0002-use-deepseek-api.md
├── ADR-0003-use-sqlite-for-v0.md
└── ADR-0004-use-fastapi.md
```

ADR 推荐模板：

```md
# ADR-0001: Use LangGraph for Agent Workflow

## Status
Accepted

## Context
项目需要实现 plan -> research -> summary -> critique 的多阶段 Agent 工作流。

## Decision
使用 LangGraph 作为 v0 的 workflow 编排框架。

## Alternatives
1. LangChain AgentExecutor
2. CrewAI
3. AutoGen
4. 手写状态机

## Consequences
优点：
- 状态流清晰
- 适合多阶段 Agent
- 方便调试和可视化

缺点：
- 学习成本高于普通 LangChain
- 需要设计 state schema
```

SDD 和 ADR 很适合结合使用：spec 记录“要做什么和怎么做”，ADR 记录“为什么这样做”。近期关于 AI 编程时代 ADR 的讨论也强调，ADR 的价值在于让决策在写完之后继续服务后续维护，而不是一次性文档。([Zenn](https://zenn.dev/kosk_t/articles/adr-lightweight-decision-records-for-ai?locale=en&utm_source=chatgpt.com))

------

# 五、`04_development/`：保存开发规范和本地运行方法

这个目录是为了让你、AI、未来的协作者快速启动项目。

建议：

```text
04_development/
├── setup.md
├── commands.md
├── coding-standards.md
├── git-workflow.md
├── env-vars.md
└── contribution-guide.md
```

## `setup.md`

写如何安装：

~~~md
# Setup

## Requirements
- Python 3.11+
- uv
- Node.js 20+
- Docker

## Install

```bash
uv sync
~~~

## Run

~~~bash
uv run python main.py
## `commands.md`

保存常用命令：

```md
# Commands

## Development

```bash
uv run fastapi dev app/main.py
~~~

## Test

```bash
uv run pytest
```

## Lint

~~~bash
uv run ruff check .
## `git-workflow.md`

保存你的 Git 流程：

```md
# Git Workflow

## Branch Naming
- feature/xxx
- fix/xxx
- docs/xxx
- refactor/xxx

## Commit Style
- feat:
- fix:
- docs:
- refactor:
- test:
- chore:

## PR Checklist
- [ ] Tests passed
- [ ] Docs updated
- [ ] Acceptance criteria checked
~~~

------

# 六、`05_testing/`：保存测试策略和验收方式

这个目录非常重要，尤其是你用 AI 写代码时。

AI 最容易犯的问题是：功能看起来能跑，但边界情况没覆盖。

建议：

```text
05_testing/
├── test-strategy.md
├── test-cases.md
├── regression-checklist.md
└── evaluation-metrics.md
```

## `test-strategy.md`

写项目怎么测：

```md
# Test Strategy

## Unit Tests
测试单个函数或模块。

## Integration Tests
测试模块之间的数据流。

## E2E Tests
测试完整用户流程。

## Regression Tests
每次修改后必须保证旧功能不坏。
```

## `evaluation-metrics.md`

如果是 AI Agent 项目，可以写：

```md
# Evaluation Metrics

## Functional Metrics
- 是否完成任务
- 输出是否结构化
- 是否遵守引用要求
- 是否能处理失败场景

## Agent Metrics
- 工具调用成功率
- 平均执行步数
- 失败恢复能力
- 幻觉率
- 报告可读性
```

------

# 七、`06_operations/`：保存部署、发布、排错文档

如果你的项目只是本地 demo，这部分可以很轻。

建议：

```text
06_operations/
├── deployment.md
├── release-process.md
├── logging-observability.md
└── troubleshooting.md
```

## `troubleshooting.md`

非常值得保存。

例如：

~~~md
# Troubleshooting

## DeepSeek API 401
原因：
- API key 错误
- 环境变量未加载

解决：
```bash
echo $DEEPSEEK_API_KEY
~~~

## uv command not found

原因：

- `~/.local/bin` 未加入 PATH

解决：

~~~bash
source $HOME/.local/bin/env
这类文档在你反复折腾环境时非常有价值。

---

# 八、`07_research/`：保存调研、竞品、实验记录

这个目录适合你的科研项目、Agent 项目、Vibe Coding 项目。

```text
07_research/
├── references.md
├── competitor-analysis.md
├── experiment-log.md
└── idea-backlog.md
~~~

## `references.md`

保存论文、博客、文档链接。

```md
# References

## Agent Framework
- LangGraph docs
- CrewAI docs
- AutoGen docs

## SDD
- Kiro Specs
- GitHub Spec Kit
- Martin Fowler SDD discussion
```

## `experiment-log.md`

适合保存实验记录：

```md
# Experiment Log

## 2026-06-17

### Goal
测试 planner prompt 的稳定性。

### Setup
- Model: deepseek-chat
- Temperature: 0.2
- Input topics: 10

### Result
- 8/10 输出符合格式
- 2/10 缺少 search strategy

### Conclusion
需要在 prompt 中强制 JSON schema。
```

------

# 九、哪些文档一定要保存？

我建议你按优先级保存。

## P0：必须保存

这些是 SDD 的核心资产。

```text
docs/01_specs/**/requirements.md
docs/01_specs/**/design.md
docs/01_specs/**/tasks.md
docs/01_specs/**/acceptance.md
docs/02_architecture/system-overview.md
docs/03_decisions/ADR-xxxx.md
docs/04_development/setup.md
docs/04_development/commands.md
```

这些文档决定了：

1. 这个项目为什么存在；
2. 每个功能要做什么；
3. 每个功能怎么实现；
4. 怎么判断完成；
5. 为什么做了某个技术选择；
6. 如何运行项目。

------

## P1：强烈建议保存

```text
docs/02_architecture/module-map.md
docs/02_architecture/data-flow.md
docs/04_development/git-workflow.md
docs/04_development/env-vars.md
docs/05_testing/test-strategy.md
docs/05_testing/regression-checklist.md
docs/06_operations/troubleshooting.md
```

这些文档可以显著提升可维护性。

------

## P2：按项目情况保存

```text
docs/07_research/references.md
docs/07_research/competitor-analysis.md
docs/07_research/experiment-log.md
docs/08_meetings/
docs/09_assets/
```

如果是科研、Agent、面试展示项目，这些很有用。

------

# 十、哪些东西不建议放进 `docs/`？

不要把 `docs/` 变成垃圾场。

不建议保存：

```text
1. 大段 AI 聊天原文
2. 没整理过的 prompt 尝试
3. 临时 debug 记录
4. 过期且无结论的方案
5. 可以从代码自动生成的重复内容
6. 私密信息，例如 API Key、Token、账号密码
7. 依赖安装包、模型文件、大型数据集
```

如果你确实想保存 AI 对话，建议整理成：

```text
原始对话 → 提炼结论 → 写入 spec / ADR / troubleshooting
```

而不是直接把整段聊天塞进文档。

------

# 十一、一个更轻量的版本

如果你觉得上面的目录太重，个人项目可以先用这个最小版：

```text
docs/
├── README.md
├── specs/
│   └── feature-name/
│       ├── requirements.md
│       ├── design.md
│       ├── tasks.md
│       └── acceptance.md
│
├── architecture/
│   ├── overview.md
│   └── data-flow.md
│
├── decisions/
│   └── ADR-0001-tech-stack.md
│
├── development/
│   ├── setup.md
│   └── commands.md
│
└── testing/
    └── test-strategy.md
```

这是我最推荐你当前使用的版本。

------

# 十二、我建议你的实际工作流

每次开发一个新功能时，按这个顺序做：

```text
1. 新建 docs/specs/feature-name/
2. 写 requirements.md
3. 写 design.md
4. 写 tasks.md
5. 写 acceptance.md
6. 让 AI 根据 spec 写代码
7. 跑测试
8. 更新 changelog.md
9. 如果做了重要技术选择，补 ADR
10. 如果踩坑，补 troubleshooting.md
```

也就是：

```text
需求 → 设计 → 任务 → 实现 → 验收 → 记录决策/踩坑
```

这才是 SDD 真正有价值的地方。

------

# 十三、给你一个最终推荐模板

你可以直接在项目里创建：

```text
docs/
├── README.md
├── specs/
│   ├── _template/
│   │   ├── requirements.md
│   │   ├── design.md
│   │   ├── tasks.md
│   │   ├── acceptance.md
│   │   └── changelog.md
│   └── your-feature-name/
│       ├── requirements.md
│       ├── design.md
│       ├── tasks.md
│       ├── acceptance.md
│       └── changelog.md
│
├── architecture/
│   ├── overview.md
│   ├── module-map.md
│   ├── data-flow.md
│   ├── api-contracts.md
│   └── database-schema.md
│
├── decisions/
│   └── ADR-0001-tech-stack.md
│
├── development/
│   ├── setup.md
│   ├── commands.md
│   ├── env-vars.md
│   ├── coding-standards.md
│   └── git-workflow.md
│
├── testing/
│   ├── test-strategy.md
│   ├── test-cases.md
│   └── regression-checklist.md
│
├── operations/
│   ├── deployment.md
│   └── troubleshooting.md
│
├── research/
│   ├── references.md
│   ├── experiment-log.md
│   └── idea-backlog.md
│
└── assets/
    ├── diagrams/
    └── images/
```

你可以把它作为你后续所有 Vibe Coding / Agent 项目的通用文档结构。我的建议是：**不要一开始就把所有文件写满，先保证每个功能都有 requirements、design、tasks、acceptance 四件套。**
