---
title: A2A-Intro
date: 2026-07-05 21:16:26
tags: [Agent,AI]
---
好的，那么在新的事物发生的时候，总是会有很多的协议出现（此处没有按时慈禧和特朗普，话说特朗普到底和伊朗签了协议没有，太久没看新闻了），A2A自然就是一个规范AIAgent之间进行沟通的协议，嗯，希望Agent不会偷偷骂我，不要这么智能了，我还得上班。。。

> 截至 2026 年 7 月，A2A 已发布稳定的 v1.0 协议规范。它是一套用于 Agent 发现、通信、任务委派和结果交换的开放协议。

---

# 1. 从一个 Coding Agent 场景开始

假设我们正在开发一个类似 Claude Code 的 Coding Agent。

用户提出需求：

> 修复 GitHub Issue #123，补充单元测试，并检查修改是否引入新的安全问题。

为了完成这个任务，我们希望使用多个专业 Agent：

```text
用户
 │
 ▼
Coordinator Agent
 │
 ├── Code Agent
 │      负责分析 Issue、修改代码
 │
 ├── Test Agent
 │      负责生成测试、运行测试
 │
 └── Review Agent
        负责代码审查和安全检查
```

从业务逻辑上看，这种分工很合理。

但真正开始开发后，会遇到一系列问题。

Coordinator Agent 怎么知道 Code Agent 能做什么？

它可能需要知道：

```text
是否支持 Python？
是否支持 Java？
能否读取 Git 仓库？
能否直接生成 Git Patch？
是否支持流式返回？
需要什么认证方式？
```

接下来，Coordinator 应该怎样向 Code Agent 发任务？

可能有人设计：

```http
POST /generate-code
```

另一个 Agent 设计：

```http
POST /execute-task
```

还有一个 Agent 使用：

```http
POST /chat
```

请求结构也可能完全不同：

```json
{
  "prompt": "修复 Issue #123"
}
```

或者：

```json
{
  "task_type": "fix_issue",
  "repository": "...",
  "issue_id": 123
}
```

甚至：

```json
{
  "messages": [
    {
      "role": "user",
      "content": "修复 Issue #123"
    }
  ]
}
```

此时，Coordinator 必须了解每个 Agent 的私有接口。

问题还没有结束。

Code Agent 收到任务后，可能需要运行十分钟。在这十分钟内：

* Coordinator 怎样知道任务有没有开始？
* 怎样获得执行进度？
* 怎样取消任务？
* 网络断开后怎样重新获取状态？
* Agent 修改代码后，怎样返回代码补丁？
* Agent 发现需求不明确，需要用户补充信息时怎么办？
* Agent 需要用户登录 GitHub 时怎么办？

这些问题已经超出了普通函数调用的范畴。

A2A 要解决的，就是这类问题。

---

# 2. 为什么需要 A2A？

## 2.1 没有统一协议，每个 Agent 都需要单独适配

假设系统中只有两个 Agent：

```text
Coordinator ──────► Code Agent
```

我们手写一个 HTTP 接口即可。

系统扩展到四个 Agent：

```text
Coordinator
 ├──► Code Agent
 ├──► Test Agent
 └──► Review Agent
```

仍然可以手动适配。

但随着 Agent 数量继续增加，不同 Agent 之间可能需要互相调用：

```text
Code Agent ─────► Test Agent

Test Agent ─────► Debug Agent

Review Agent ───► Security Agent

Security Agent ─► Code Agent
```

每增加一个 Agent，都可能需要新增大量适配逻辑。

假设存在：

```text
Agent A
Agent B
Agent C
Agent D
```

它们分别使用不同接口：

```text
Agent A：

POST /chat
{
    "prompt": "..."
}
```

```text
Agent B：

POST /tasks
{
    "instruction": "..."
}
```

```text
Agent C：

POST /agent/run
{
    "messages": [...]
}
```

调用方需要为每种 Agent 编写不同的客户端：

```python
async def call_agent_a():
    ...

async def call_agent_b():
    ...

async def call_agent_c():
    ...
```

系统规模增加后，会出现大量：

* API 适配器；
* 请求格式转换；
* 状态转换；
* 错误码转换；
* 流式协议适配；
* 鉴权逻辑适配。

整体集成复杂度可能逐渐接近平方级增长。

A2A 希望建立一个公共边界：

```text
             A2A 协议

Coordinator ─────────► Code Agent

Coordinator ─────────► Test Agent

Coordinator ─────────► Review Agent
```

调用方不再针对每个 Agent 发明一套通信方式。

---

## 2.2 为什么不直接使用 REST API？

这是理解 A2A 时最重要的问题之一。

有人可能会说：

> Agent 也是一个后端服务，给它写 REST API 不就行了吗？

当然可以。

实际上，A2A 自己也可以运行在 HTTP 之上。

问题是：

> HTTP 或 REST 主要解决“消息怎样传输”，但没有统一规定“Agent 应该怎样协作”。

普通 REST API 可以定义：

```http
POST /tasks
```

但它不会自动告诉我们：

* Agent 怎样描述自己的能力？
* Agent 怎样公开支持的输入和输出格式？
* 一个 Agent 怎样发现另一个 Agent？
* 长时间任务有哪些统一状态？
* Agent 怎样表示“正在工作”？
* Agent 怎样表示“需要用户补充信息”？
* Agent 怎样返回中间进度？
* Agent 怎样返回最终产物？
* Agent 怎样恢复之前的任务？
* Agent 怎样声明支持流式响应？

每个团队都可以自行设计这些内容。

但自行设计的结果，就是不同 Agent 的接口互不兼容。

因此，更准确地说：

```text
HTTP：

解决数据怎样从 Agent A 传输到 Agent B。


A2A：

定义 Agent A 和 Agent B 应该用什么语义进行协作。
```

A2A 并不是 HTTP 的替代品。

它更像建立在网络传输之上的 Agent 应用层协议。

A2A v1.0 可以使用不同协议绑定；当前官方 Python SDK支持 JSON-RPC、HTTP+JSON/REST 和 gRPC。

---

## 2.3 为什么不能把 Agent 当成普通工具？

假设有一个计算器：

```python
result = calculator(
    expression="100 * 0.8"
)
```

输入和输出都非常明确：

```text
输入：

100 × 0.8


输出：

80
```

工具一般具有以下特点：

```text
调用者知道工具有什么能力；

调用者知道应该传什么参数；

调用者控制整体执行流程；

工具执行一个相对明确的操作；

工具通常不会主动修改任务计划。
```

Agent 不完全一样。

例如：

```text
请分析 Issue #123，
找到 Bug，
修改代码，
补充测试，
并保证现有功能没有回归。
```

Code Agent 可能自行决定：

```text
1. 阅读 Issue；

2. 搜索相关代码；

3. 查看 Git 历史；

4. 建立修改方案；

5. 修改三个文件；

6. 运行测试；

7. 发现测试失败；

8. 调整实现；

9. 再次运行测试；

10. 生成代码补丁。
```

调用方只描述目标，并不一定知道 Agent 内部具体会执行哪些步骤。

因此可以粗略理解：

```text
工具：

“执行这个操作。”


Agent：

“完成这个目标。”
```

工具更偏向：

```text
Command
```

Agent 更偏向：

```text
Delegation
```

也就是任务委派。

---

## 2.4 Agent 可能是长时间运行的

普通 API 经常采用：

```text
请求
 ↓
处理
 ↓
响应
```

例如：

```text
GET /users/123

几百毫秒后：

返回用户信息
```

但 Agent 的任务可能持续：

```text
5 分钟；

30 分钟；

几个小时；

甚至等待人工操作后继续。
```

例如深度研究 Agent：

```text
用户：

研究 2025—2026 年 Coding Agent
上下文管理技术的发展趋势。


Research Agent：

1. 搜索论文；

2. 搜索技术博客；

3. 阅读开源项目；

4. 提取技术路线；

5. 交叉验证；

6. 编写报告。
```

整个任务可能持续很长时间。

此时需要的不只是一次 HTTP 响应，而是完整任务生命周期：

```text
任务已经提交

        ↓

正在工作

        ↓

需要补充信息

        ↓

继续工作

        ↓

完成
```

A2A 将 `Task` 作为核心对象，用统一状态描述 Agent 的工作过程。

---

# 3. A2A 到底是什么？

## 3.1 一句话定义

A2A 是一套用于不同 Agent 之间：

```text
发现能力；

交换消息；

委派任务；

跟踪状态；

传递结果；
```

的开放通信协议。

A2A 的目标是让不同语言、不同框架、不同厂商甚至不同组织中的 Agent，可以使用公共的交互模型进行协作。

---

## 3.2 类比理解

可以将 A2A 与其他协议进行类比。

HTTP 解决：

```text
Web 客户端怎样与 Web 服务通信。
```

SMTP 解决：

```text
不同邮件服务器怎样交换邮件。
```

MCP 解决：

```text
AI 应用怎样连接工具、数据和外部系统。
```

A2A 解决：

```text
不同 Agent 怎样发现彼此，并进行任务级协作。
```

---

## 3.3 A2A 不是什么

A2A 不是大模型。

它不会决定使用：

```text
GPT；

Claude；

Gemini；

DeepSeek。
```

A2A 不是 Agent 框架。

它不会要求使用：

```text
LangGraph；

Google ADK；

CrewAI；

AutoGen。
```

A2A 也不是多 Agent 编排算法。

它不会替你决定：

```text
应该调用哪个 Agent；

任务应该怎样拆分；

多个 Agent 应该并行还是串行；

Agent 失败后应该重试还是降级。
```

这些逻辑仍然由 Coordinator、Agent Runtime 或工作流系统负责。

A2A 解决的是：

> 当一个 Agent 已经决定调用另一个 Agent 后，双方如何使用统一方式进行交互。

---

# 4. A2A 的核心角色和对象

理解 A2A，需要掌握以下对象：

```text
Client Agent

Remote Agent

Agent Card

Skill

Message

Part

Task

Artifact
```

可以先记住一句话：

> Client Agent 读取 Remote Agent 的 Agent Card，了解它提供的 Skill，然后通过 Message 委派任务；复杂任务使用 Task 跟踪状态，最终结果通过 Artifact 返回。

---

# 4.1 Client Agent 与 Remote Agent

假设：

```text
Coordinator Agent
        │
        │ A2A
        ▼
Code Agent
```

此时：

```text
Coordinator Agent：

Client Agent


Code Agent：

Remote Agent
```

Client Agent 是发起请求的一方。

Remote Agent 是接收任务并执行任务的一方。

需要注意：

> Client 和 Remote 是一次交互中的角色，而不是 Agent 的永久身份。

例如：

```text
Coordinator
      │
      ▼
Code Agent
      │
      ▼
Test Agent
```

第一次调用：

```text
Coordinator：

Client Agent


Code Agent：

Remote Agent
```

第二次调用：

```text
Code Agent：

Client Agent


Test Agent：

Remote Agent
```

同一个 Agent 可以同时扮演客户端和服务端。

---

# 4.2 Agent Card：Agent 的能力说明书

假设 Coordinator 获得一个 Agent 地址：

```text
https://code-agent.example.com
```

Coordinator 首先需要知道：

```text
这个 Agent 是谁？

它能做什么？

怎样调用它？

支持哪些协议？

支持什么输入？

能够返回什么内容？

需要怎样认证？
```

Agent Card 就是 Agent 对外公开的能力描述。

可以将它理解成：

```text
Agent 的数字名片

+

Agent 的服务说明书

+

Agent 的能力清单
```

A2A 约定 Agent 可以通过标准地址公开 Agent Card：

```text
https://example.com/.well-known/agent-card.json
```

除此之外，也可以通过 Agent Registry、服务目录或直接配置发现 Agent。

一个简化的 Agent Card 可能类似：

```json
{
  "name": "Code Agent",
  "description": "负责分析代码、修复 Bug 和生成代码补丁",
  "version": "1.2.0",

  "capabilities": {
    "streaming": true
  },

  "supportedInterfaces": [
    {
      "url": "https://code-agent.example.com",
      "protocolBinding": "JSONRPC",
      "protocolVersion": "1.0"
    }
  ],

  "skills": [
    {
      "id": "fix_bug",
      "name": "Bug Fix",
      "description": "分析 Bug 并生成代码修改"
    }
  ]
}
```

Agent Card 通常描述：

```text
Agent 名称；

Agent 描述；

Agent 版本；

支持的协议接口；

支持的输入格式；

支持的输出格式；

是否支持流式返回；

是否支持扩展 Agent Card；

对外公开的 Skill；

认证方式。
```

官方规范还支持认证后的 Extended Agent Card。

例如：

公开用户只能看到：

```text
代码解释；

代码审查。
```

登录企业账号后，可以看到：

```text
访问企业 Git 仓库；

部署测试环境；

修改内部项目。
```

扩展 Agent Card 可以根据认证身份返回更多能力信息。

---

# 4.3 Skill：Agent 声明的能力

Skill 表示 Agent 能完成的一类任务。

例如 Code Agent 可以公开：

```text
代码解释；

Bug 定位；

代码生成；

代码重构；

生成测试；

代码审查。
```

对应的 Skill 可以是：

```json
{
  "id": "fix_bug",

  "name": "Bug Fix",

  "description": "分析 Bug 原因并生成代码修改",

  "tags": [
    "coding",
    "debugging"
  ],

  "examples": [
    "修复 Issue #123",
    "分析用户登录失败的问题"
  ]
}
```

Skill 可以包含：

* 唯一标识；
* 名称；
* 描述；
* 标签；
* 示例请求；
* 输入媒体类型；
* 输出媒体类型；
* 特定安全要求。

这些信息帮助 Client Agent 判断远程 Agent 是否适合当前任务。

但需要注意一个容易误解的地方：

> Skill 主要用于能力描述和发现，不等同于传统函数调用中的函数名。

传统工具调用可能是：

```python
fix_bug(
    issue_id=123
)
```

而 A2A 更偏向发送 Message：

```text
请分析 Issue #123，
修复问题并生成 Git Patch。
```

Agent 根据自己的能力理解任务。

A2A 的核心 Message 请求并不要求调用方必须指定某个 Skill ID。Skill 更像：

```text
“我擅长什么”
```

而不是：

```text
“你必须调用我的第 3 个函数”
```

---

# 4.4 Message：Agent 之间交换的信息

Message 表示一次通信。

例如 Client Agent 向 Code Agent 发送：

```text
请修复 Issue #123，
补充测试，
最终返回 Git Patch。
```

这是一条 Message。

Agent 可能回复：

```text
Issue 描述中没有提供复现步骤，
请补充错误日志。
```

这也是一条 Message。

Message 具有角色：

```text
user

或

agent
```

这里的 `user` 不一定是真实人类。

它表示：

```text
当前请求的发起方。
```

例如：

```text
Coordinator：

role = user


Code Agent：

role = agent
```

---

# 4.5 Part：Message 中的内容

一条消息可能不仅包含文本。

例如 Coordinator 向 Code Agent 提交：

```text
任务说明；

Issue JSON；

错误日志；

截图；

代码压缩包。
```

因此，Message 可以由多个 Part 组成。

A2A 的 Part 可以承载：

```text
文本；

文件；

结构化数据。
```

例如：

```text
Message

├── Text Part
│
│     “请分析这个错误”
│
├── File Part
│
│     error.log
│
└── Data Part
      {
          "repository": "...",
          "issue_id": 123
      }
```

Message 和 Artifact 都可以使用 Part 承载不同类型的数据。

---

# 4.6 Task：Agent 的任务生命周期

Task 是 A2A 中最重要的对象。

可以把 Task 理解成：

```text
一个具有状态、
上下文、
历史记录和输出结果的 Agent 工作单。
```

Task 可能包含：

```json
{
  "id": "task-123",

  "contextId": "context-456",

  "status": {
    "state": "TASK_STATE_WORKING"
  },

  "artifacts": [],

  "history": []
}
```

Task 有自己的状态。

典型生命周期如下：

```text
SUBMITTED

任务已经提交

      │
      ▼

WORKING

Agent 正在执行

      │
      ├─────────────┐
      │             │
      ▼             ▼

INPUT_REQUIRED    AUTH_REQUIRED

需要补充信息      需要完成认证

      │             │
      └──────┬──────┘
             │
             ▼

          WORKING

             │
             ▼

         COMPLETED
```

任务也可能进入：

```text
FAILED

执行失败


CANCELED

任务被取消


REJECTED

Agent 拒绝执行
```

A2A v1.0 定义了提交、工作、完成、失败、取消、需要输入、拒绝和需要认证等状态。

---

## 为什么一定要有 Task？

假设用户要求：

> 对整个项目进行架构分析。

Agent 需要执行二十分钟。

如果没有 Task，只能：

```text
请求

    ↓

连接保持二十分钟

    ↓

返回结果
```

一旦网络断开：

```text
任务还在运行吗？

任务失败了吗？

应该重新提交吗？

重新提交会不会执行两次？
```

调用方很难判断。

有 Task 后：

```text
提交任务

    ↓

获得：

task_id = task-123

    ↓

网络断开

    ↓

重新查询：

GET task-123

    ↓

当前状态：

WORKING
```

Task 将 Agent 的执行过程变成可管理的资源。

---

# 4.7 Artifact：Agent 的正式输出

Artifact 表示 Agent 生成的任务产物。

例如 Code Agent 完成任务后生成：

```text
代码补丁；

修改后的源代码；

测试报告；

架构文档；

JSON 分析结果。
```

这些都可以作为 Artifact。

例如：

```text
Task

├── Artifact 1
│
│     bug-fix.patch
│
├── Artifact 2
│
│     test-report.json
│
└── Artifact 3

      analysis.md
```

Message 和 Artifact 的职责不同。

Message 更偏向：

```text
交流；

说明；

提问；

状态信息。
```

Artifact 更偏向：

```text
正式结果；

文件；

结构化输出；

可保存的任务产物。
```

A2A v1.0 明确区分 Message 与 Artifact，并建议任务输出使用 Artifact，而不是仅放在普通消息中。

例如：

```text
Message：

“代码修改已经完成，共修改三个文件。”


Artifact：

bug-fix.patch
```

---

# 5. 一个完整的 A2A 工作流程

现在将前面的概念串起来。

假设 Coordinator 需要调用 Code Agent。

完整流程如下：

```text
Coordinator Agent

        │

        │ 1. 获取 Agent Card

        ▼

Code Agent

        │

        │ 2. 返回能力信息

        ▼

Coordinator Agent

        │

        │ 3. 发送 Message

        ▼

Code Agent

        │

        │ 4. 创建 Task

        ▼

Coordinator Agent

        │

        │ 5. 接收状态更新

        ▼

Code Agent

        │

        │ 6. 返回 Artifact

        ▼

Coordinator Agent
```

---

## 第一步：发现 Agent

Coordinator 获取：

```text
https://code-agent.example.com/
.well-known/
agent-card.json
```

得到：

```text
Agent：

Code Agent


Skills：

Bug Fix

Code Refactoring

Unit Test Generation


支持：

Streaming


输出：

text/plain

application/json
```

---

## 第二步：判断 Agent 是否合适

Coordinator 根据 Agent Card 判断：

```text
当前任务：

修复代码 Bug


Agent Skill：

支持 Bug Fix


输入：

支持文本和结构化数据


输出：

支持 Git Patch


结论：

可以调用。
```

---

## 第三步：发送 Message

Coordinator 发送：

```text
请修复 Issue #123。

要求：

1. 分析根因；

2. 修改代码；

3. 补充单元测试；

4. 返回 Git Patch；

5. 不要直接提交代码。
```

---

## 第四步：Agent 返回 Message 或 Task

对于简单任务，Agent 可以直接返回 Message。

例如：

```text
用户：

Python 中 list 和 tuple 有什么区别？


Agent：

直接返回解释。
```

不一定需要创建 Task。

对于复杂任务：

```text
修复整个项目中的并发问题。
```

Agent 可以创建 Task：

```json
{
  "id": "task-123",

  "status": {
    "state": "TASK_STATE_SUBMITTED"
  }
}
```

A2A 允许简单交互直接返回 Message，也允许复杂任务创建 Task 后异步处理。

---

## 第五步：获取任务进度

Task 状态发生变化：

```text
SUBMITTED

    ↓

WORKING
```

Agent 返回进度：

```text
已经完成仓库分析。

发现问题位于：

src/auth/token.py

正在生成修改方案。
```

Client 可以通过不同方式获取进度。

### 方式一：轮询

```text
Coordinator：

任务完成了吗？


Code Agent：

还在执行。


几秒后：


Coordinator：

现在完成了吗？


Code Agent：

已经完成。
```

---

### 方式二：流式响应

Agent 持续推送：

```text
10%

读取项目结构


30%

定位问题代码


60%

完成代码修改


80%

运行测试


100%

生成 Git Patch
```

A2A 支持通过流式连接返回任务状态变化和 Artifact 更新。

---

### 方式三：Push Notification

Client 注册回调地址。

任务完成后：

```text
Code Agent

      │

      │ HTTP Webhook

      ▼

Coordinator
```

适合持续时间很长、不希望一直保持网络连接的任务。

---

## 第六步：Agent 请求额外信息

Code Agent 发现：

```text
Issue 中没有错误日志。
```

Task 状态变为：

```text
INPUT_REQUIRED
```

Agent 发送 Message：

```text
请提供生产环境错误日志，
否则无法确定异常发生的位置。
```

Coordinator 可以：

```text
向用户询问；

调用日志系统；

调用另一个 Agent；

直接发送已有日志。
```

获得信息后，再向原 Task 发送 Message：

```text
错误日志如下：

...
```

Task 恢复：

```text
INPUT_REQUIRED

        ↓

WORKING
```

---

## 第七步：返回 Artifact

任务完成：

```text
WORKING

      ↓

COMPLETED
```

Task 中生成：

```text
Artifact：

bug-fix.patch


Artifact：

test-report.json


Artifact：

root-cause-analysis.md
```

Coordinator 读取 Artifact，并向用户汇总：

```text
问题已经修复。

根因：

Token 刷新存在并发竞争。

修改：

增加互斥控制。

测试：

新增三个并发测试，

全部通过。
```

---

# 6. A2A 到底解决了什么问题？

可以总结为六点。

---

## 6.1 解决 Agent 之间的互操作问题

不同 Agent 可以使用不同技术：

```text
Agent A：

Python

LangGraph


Agent B：

Java

Spring AI


Agent C：

TypeScript

自研框架


Agent D：

Google ADK
```

只要对外实现相同的 A2A 协议，就可以使用统一方式通信。

A2A 的重点不是统一内部实现。

而是统一外部边界。

```text
Agent 内部：

自由实现


Agent 外部：

统一协议
```

---

## 6.2 降低 Agent 集成成本

没有 A2A：

```text
Coordinator

├── GitHub Agent Adapter

├── Coding Agent Adapter

├── Test Agent Adapter

├── Review Agent Adapter

└── Deployment Agent Adapter
```

使用 A2A：

```text
Coordinator

        │

        │ A2A Client

        ▼

所有兼容 A2A 的 Agent
```

---

## 6.3 隐藏 Agent 内部实现

调用方不需要知道：

```text
使用什么模型；

使用什么 Prompt；

使用什么框架；

内部有几个子 Agent；

使用怎样的规划算法；

是否使用 RAG；

是否使用 MCP。
```

调用方只需要知道：

```text
你能做什么？

怎样调用你？

任务执行到哪里？

最终结果是什么？
```

A2A 将 Agent 视为可能独立且内部不透明的系统。

---

## 6.4 支持长时间任务

通过 Task，可以统一处理：

```text
任务状态；

任务查询；

任务取消；

实时进度；

断线恢复；

异步执行。
```

---

## 6.5 支持动态多轮协作

Agent 可以：

```text
请求更多信息；

请求用户授权；

返回中间结果；

根据新信息继续执行。
```

调用过程不再局限于：

```text
请求一次

↓

响应一次
```

---

## 6.6 建立跨团队和跨组织边界

在同一个项目中，直接调用 Python 对象可能已经足够。

但如果 Agent 属于不同团队：

```text
研发团队：

Code Agent


质量团队：

Test Agent


安全团队：

Security Agent
```

甚至属于不同公司：

```text
企业内部 Agent

        │

        │ A2A

        ▼

外部供应商 Agent
```

统一协议的价值会明显增加。

---

# 7. A2A 与 MCP 有什么区别？

这是最容易混淆的问题。

先记住：

```text
MCP：

Agent 连接工具和上下文。


A2A：

Agent 连接另一个 Agent。
```

MCP 官方将自己定义为 AI 应用连接外部系统的开放标准，包括数据源、工具和工作流。

---

## 7.1 架构关系

```text
                    A2A

Coordinator Agent ─────────► Coding Agent

                                  │

                                  │ MCP

                                  ▼

                     GitHub / 文件系统 / 数据库
```

Coordinator 将：

```text
“修复 Issue #123”
```

委派给 Coding Agent。

这是 A2A。

Coding Agent 内部需要：

```text
读取 GitHub Issue；

搜索代码；

修改文件；

运行测试。
```

这些能力可以通过 MCP 获得。

---

## 7.2 MCP 与 A2A 对比

| 对比维度    | MCP                  | A2A                     |
| ------- | -------------------- | ----------------------- |
| 主要连接对象  | AI 应用与工具、数据、外部系统     | Agent 与 Agent           |
| 核心关系    | 使用能力                 | 委派任务                    |
| 调用方控制程度 | 调用方通常决定调用哪个工具        | Remote Agent 可以自主规划执行过程 |
| 能力描述    | Tool、Resource、Prompt | Agent Card、Skill        |
| 主要交互    | 工具调用、资源读取            | Message、Task、Artifact   |
| 长任务生命周期 | 不是主要抽象               | Task 是核心抽象              |
| 多轮任务协作  | 可以实现，但不是主要定位         | 协议直接支持                  |
| 典型例子    | 搜索数据库                | 委派研究任务                  |

---

## 7.3 一个 Coding Agent 示例

```text
用户：

修复 Issue #123。

        │

        ▼

Coordinator Agent

        │

        │ A2A

        ▼

Coding Agent

        │

        ├── MCP → GitHub

        ├── MCP → 文件系统

        ├── MCP → Git

        └── MCP → 测试命令
```

其中：

```text
Coordinator：

负责决定将任务交给谁。


A2A：

负责 Coordinator 与 Coding Agent 通信。


Coding Agent：

负责规划怎样完成任务。


MCP：

负责向 Coding Agent 提供工具。
```

---

## 7.4 MCP Server 能不能封装 Agent？

可以。

我们完全可以把 Agent 包装成：

```text
MCP Tool：

run_coding_agent
```

然后：

```python
run_coding_agent(
    task="修复 Issue #123"
)
```

技术上没有问题。

但此时需要自己处理：

```text
长任务状态；

Agent 能力发现；

任务恢复；

多轮交互；

任务取消；

中间进度；

正式 Artifact。
```

如果只是一个简单 Agent：

```text
输入问题

↓

返回答案
```

封装成 MCP Tool 可能已经足够。

如果 Agent 是：

```text
独立部署；

长期运行；

具有自主规划能力；

需要多轮交互；

需要任务状态；

需要跨组织协作；
```

A2A 的语义会更加合适。

---

# 8. A2A 的实际应用场景

# 8.1 Coding Agent 团队

```text
用户

 │

 ▼

Coordinator Agent

 │

 ├──── A2A ────► Architecture Agent

 │

 ├──── A2A ────► Coding Agent

 │

 ├──── A2A ────► Testing Agent

 │

 └──── A2A ────► Review Agent
```

用户请求：

```text
实现用户登录功能。
```

Coordinator 拆分：

```text
Architecture Agent：

设计认证架构。


Coding Agent：

实现代码。


Testing Agent：

生成测试。


Review Agent：

检查安全问题。
```

每个 Agent 独立部署。

每个 Agent 对外公开 Agent Card。

Coordinator 根据 Skill 选择 Agent。

---

# 8.2 深度研究 Agent

```text
Research Coordinator

 │

 ├──► Paper Search Agent

 │

 ├──► Web Research Agent

 │

 ├──► Data Analysis Agent

 │

 └──► Report Agent
```

研究任务：

> 调研计算卸载领域中大模型辅助资源调度的发展趋势。

Coordinator 可以：

```text
1. 将论文检索交给 Paper Agent；

2. 将产业调研交给 Web Agent；

3. 将数据统计交给 Analysis Agent；

4. 将全部结果交给 Report Agent。
```

每个 Agent 返回独立 Artifact：

```text
paper-matrix.xlsx

industry-report.md

trend-data.json

final-report.md
```

---

# 8.3 企业业务 Agent

用户提出：

> 帮我安排下周去深圳出差。

企业助手调用：

```text
Travel Agent

├──► Flight Agent

├──► Hotel Agent

├──► Approval Agent

└──► Expense Agent
```

Flight Agent 负责：

```text
查询航班；

比较价格；

完成预订。
```

Approval Agent 负责：

```text
检查企业差旅政策；

请求主管审批。
```

不同 Agent 可能来自不同系统。

A2A 为这些独立系统提供统一通信方式。

---

# 8.4 跨组织 Agent 协作

假设企业需要采购服务器。

```text
企业采购 Agent

       │

       │ A2A

       ▼

供应商销售 Agent
```

采购 Agent：

```text
我们需要：

10 台 GPU 服务器，

预算 200 万元，

一个月内交付。
```

供应商 Agent：

```text
分析库存；

生成报价；

计算交付周期；

返回正式报价单。
```

结果：

```text
Artifact：

quotation.pdf
```

这种跨企业场景很难共享内部 Python 对象或统一 Agent 框架。

协议边界会更加重要。

---

# 9. 什么情况下不需要使用 A2A？

A2A 并不是多 Agent 系统的必需品。

不要因为系统中有多个 Agent，就一定引入 A2A。

---

## 场景一：同一个进程中的子 Agent

例如：

```python
coordinator.run()

coder.run()

reviewer.run()
```

它们：

```text
属于同一个项目；

使用同一个框架；

运行在同一个进程；

共享相同状态。
```

此时直接使用：

```text
LangGraph Node；

函数调用；

Python 对象；

内部事件总线；
```

可能更简单。

---

## 场景二：固定工作流

```text
输入

 ↓

生成代码

 ↓

运行测试

 ↓

代码审查

 ↓

输出
```

流程完全固定。

所有组件由同一个团队维护。

此时使用 LangGraph 或普通工作流即可。

---

## 场景三：简单工具调用

例如：

```text
查询天气；

执行 SQL；

读取文件；

运行计算器。
```

这些更适合 MCP 或普通 Tool Calling。

---

## 场景四：没有独立服务边界

假设：

```text
Planner Agent

Coder Agent

Reviewer Agent
```

只是同一个应用中的三个 Prompt。

它们没有：

```text
独立部署；

独立版本；

独立认证；

独立生命周期。
```

引入 A2A 可能只是增加复杂度。

---

## 一个简单判断方法

考虑以下问题：

```text
Agent 是否独立部署？

Agent 是否由不同团队维护？

Agent 是否使用不同技术栈？

Agent 是否需要独立升级？

Agent 是否需要跨组织访问？

任务是否长期运行？

是否需要任务状态？

是否需要中途交互？

是否希望未来替换 Agent 实现？
```

满足的条件越多，A2A 的价值越大。

---

# 10. A2A 的工程代价

A2A 带来解耦，但不是免费的。

---

## 10.1 增加网络调用

原本：

```python
result = coding_agent.run(task)
```

现在：

```text
Coordinator

     │

     │ 网络

     ▼

Coding Agent
```

增加：

```text
网络延迟；

连接失败；

请求超时；

服务不可用。
```

---

## 10.2 增加部署复杂度

每个 Agent 可能需要：

```text
独立服务；

服务发现；

身份认证；

日志；

监控；

数据库；

任务存储。
```

---

## 10.3 增加分布式系统问题

需要考虑：

```text
请求发送成功但响应丢失怎么办？

任务执行成功但通知失败怎么办？

客户端重复提交怎么办？

Agent 重启后任务是否保留？

如何追踪跨 Agent 调用链？
```

A2A 统一通信模型，但不会自动消除分布式系统复杂度。

---

## 10.4 Agent Card 不代表真实能力

Agent Card 写：

```text
支持高级代码审查。
```

并不意味着 Agent 真的擅长代码审查。

协议可以统一：

```text
Agent 如何声明能力。
```

但不能保证：

```text
能力是否真实；

结果是否正确；

Agent 是否可靠。
```

仍然需要：

```text
评测；

信誉系统；

质量监控；

权限管理。
```

---

## 10.5 安全问题

远程 Agent 应被视为不可信外部服务。

不能因为对方支持 A2A，就直接允许其：

```text
读取全部代码；

访问生产数据库；

执行任意命令；

获得长期密钥。
```

生产环境仍然需要：

```text
身份认证；

最小权限；

输入校验；

网络隔离；

审计日志；

Artifact 安全检查。
```

A2A 规范支持在 Agent Card 中声明认证方案，也支持 Agent Card 签名和认证后的扩展能力；公开 Agent Card 不应包含敏感凭据和内部实现信息。

---

# 11. 用完整 Coding Agent 案例串联 A2A

现在设计一个实际系统。

用户提出：

> 修复 GitHub Issue #123，补充测试，并生成修改报告。

系统包含：

```text
Coordinator Agent

Coding Agent

Testing Agent

Review Agent
```

---

## 11.1 Agent 能力

Coding Agent：

```text
Skill：

代码分析；

Bug 修复；

代码重构；

生成 Git Patch。
```

Testing Agent：

```text
Skill：

生成单元测试；

运行测试；

分析测试失败。
```

Review Agent：

```text
Skill：

代码审查；

安全检查；

架构检查。
```

---

## 11.2 Coordinator 发现 Agent

Coordinator 获取三个 Agent Card：

```text
Coding Agent：

支持 Bug Fix


Testing Agent：

支持 Unit Test


Review Agent：

支持 Code Review
```

---

## 11.3 Coordinator 调用 Coding Agent

发送 Message：

```text
请分析 Issue #123。

修复代码，

但不要直接提交 Git。

最终返回 Git Patch。
```

Coding Agent 创建：

```text
Task：

coding-task-001


状态：

SUBMITTED
```

随后：

```text
SUBMITTED

    ↓

WORKING
```

---

## 11.4 Coding Agent 使用 MCP 工具

Coding Agent 内部：

```text
Coding Agent

 │

 ├── MCP → GitHub

 │

 ├── MCP → 文件系统

 │

 ├── MCP → Git

 │

 └── MCP → Shell
```

执行：

```text
读取 Issue；

搜索代码；

分析 Bug；

修改文件；

生成 Patch。
```

---

## 11.5 Coding Agent 返回 Artifact

```text
Task：

coding-task-001


状态：

COMPLETED


Artifacts：

bug-fix.patch

root-cause.md
```

---

## 11.6 Coordinator 调用 Testing Agent

发送 Message：

```text
请应用附件中的代码修改，

补充单元测试，

运行完整测试集。
```

附带：

```text
File Part：

bug-fix.patch
```

Testing Agent 创建：

```text
Task：

testing-task-001
```

执行过程中：

```text
WORKING

↓

生成三个测试

↓

运行测试

↓

发现一个回归问题
```

Testing Agent 返回：

```text
Artifact：

test-report.json
```

---

## 11.7 Coordinator 再次调用 Coding Agent

发送 Message：

```text
测试发现以下回归：

...

请修改原方案。
```

Coding Agent 继续处理。

---

## 11.8 Review Agent 审查

Coordinator 提交：

```text
最终 Patch；

测试报告；

根因分析。
```

Review Agent 返回：

```text
Artifact：

code-review.md
```

---

## 11.9 Coordinator 汇总

最终向用户返回：

```text
Issue #123 已修复。

根因：

Token 缓存存在并发竞争。

代码修改：

修改三个文件。

测试：

新增四个测试，

现有测试全部通过。

代码审查：

没有发现高风险问题。
```

整个系统中：

```text
任务拆分：

Coordinator


Agent 间通信：

A2A


Agent 内部工具：

MCP


实际推理：

LLM


工作流：

LangGraph、ADK 或自研系统
```

---

# 12. 如何开始实践 A2A？

建议不要一开始开发复杂多 Agent 系统。

按照三个阶段学习。

---

## 第一阶段：两个 Agent

实现：

```text
Client Agent

      │

      │ A2A

      ▼

Hello Agent
```

Hello Agent：

```text
输入：

你好


输出：

Hello
```

重点理解：

```text
Agent Card；

Skill；

Message；

A2A Client；

A2A Server。
```

官方 Python SDK 当前要求 Python 3.10 或更高版本，并推荐使用 `uv`。可以安装核心 SDK 或 HTTP Server 扩展。

创建项目：

```bash
uv init a2a-demo

cd a2a-demo

uv add "a2a-sdk[http-server]"
```

---

## 第二阶段：加入 Task

实现：

```text
用户：

分析这个代码仓库。


Agent：

SUBMITTED

↓

WORKING

↓

COMPLETED
```

重点理解：

```text
Task；

TaskStore；

状态更新；

Artifact。
```

---

## 第三阶段：加入 Coordinator

实现：

```text
Coordinator

 │

 ├──► Coding Agent

 │

 └──► Testing Agent
```

任务：

```text
写一个函数，

然后生成测试。
```

重点理解：

```text
Agent 发现；

能力选择；

任务委派；

Artifact 传递；

多个 Task 的关联。
```

---

# 13. 最终总结

A2A 最核心的思想不是：

> 让两个大模型互相聊天。

而是：

> 为独立 Agent 建立标准化的服务边界。

没有 A2A：

```text
每个 Agent：

一套能力描述；

一套接口；

一套任务状态；

一套流式协议；

一套错误处理。
```

使用 A2A：

```text
统一 Agent 发现；

统一能力描述；

统一消息交换；

统一任务生命周期；

统一结果交付。
```

最后，可以记住这一张图：

```text
                      A2A

Coordinator Agent ──────────► Coding Agent

                                  │

                                  │ MCP

                                  ▼

                      GitHub / Git / Shell


Coordinator：

决定任务交给谁。


A2A：

负责 Agent 之间怎样协作。


Coding Agent：

决定任务怎样完成。


MCP：

提供完成任务所需的工具。
```

一句话总结：

> MCP 让 Agent 获得手脚，A2A 让 Agent 能够组成团队。
