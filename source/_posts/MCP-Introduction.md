---
title: MCP
date: 2026-06-16 14:35:44
tags: [AI,Agent]
permalink: /2026/06/16/MCP/
---

# 一、一句话是什么

**MCP 本质上是为了解决 AI 应用接入外部工具、数据源和上下文时“每接一个系统都要写一套私有适配器”的问题，通过统一的客户端-服务器协议，把工具、资源、提示词等能力标准化暴露给大模型应用，从而让不同 Agent / IDE / Chat 应用可以复用同一套外部能力。** MCP 官方文档将其定义为连接 AI 应用与外部系统的开源标准，类似“AI 应用的 USB-C 接口”。([Model Context Protocol](https://modelcontextprotocol.io/docs/getting-started/intro))

------

# 二、为什么重要

## 1.  **AI Agent 工程化、工具生态标准化、企业系统集成** 的交叉点

Anthropic 在 2024 年 11 月开源 MCP 时，强调的痛点就是 AI 助手被隔离在数据孤岛和遗留系统之外，每个新数据源都需要自定义集成，难以规模化。([Anthropic](https://www.anthropic.com/news/model-context-protocol))

面试官问 MCP，通常想看你是否理解：

- Tool Calling 和 MCP 的关系；
- MCP Host / Client / Server 架构；
- Tools / Resources / Prompts 的区别；
- MCP 为什么使用 JSON-RPC；
- stdio 和 Streamable HTTP 两类传输适合什么场景；
- 如何设计一个 MCP Server；
- MCP 的安全风险，比如权限、工具注入、Prompt Injection、高风险写操作。

## 2. 工程中为什么有用？

MCP 的工程价值在于：**把外部能力从某个特定模型厂商或某个 Agent 框架中解耦出来**。

没有 MCP 时，你可能要分别写：

```text
Claude 适配 GitHub 工具
ChatGPT 适配 GitHub 工具
Cursor 适配 GitHub 工具
VS Code Agent 适配 GitHub 工具
自研 Agent 适配 GitHub 工具
```

有 MCP 后，可以变成：

```text
GitHub MCP Server
↓
Claude / ChatGPT / Cursor / VS Code / 自研 Agent 都通过 MCP Client 连接
```

MCP 官方文档也明确说，MCP 让开发者可以“build once and integrate everywhere”，并且已经被 Claude、ChatGPT、VS Code、Cursor 等多类客户端支持。([Model Context Protocol](https://modelcontextprotocol.io/docs/getting-started/intro))

## 3. 它解决了什么痛点？

MCP 主要解决四类痛点：

第一，**工具接入碎片化**。每个 Agent 框架、模型平台、业务系统都有自己的工具接口，迁移成本高。

第二，**上下文接入不统一**。外部系统不只是函数，还可能是文件、数据库记录、知识库、Prompt 模板、日志、Schema 等。

第三，**工具发现和能力声明缺少标准**。普通 Function Calling 需要你手动把工具 schema 塞给模型；MCP 提供了 `tools/list`、`resources/list`、`prompts/list` 这类发现机制。MCP 架构文档说明，客户端可以先通过 `*/list` 方法发现可用 primitives，再执行或读取它们。([Model Context Protocol](https://modelcontextprotocol.io/docs/learn/architecture))

第四，**本地工具和远程工具缺乏统一通信方式**。MCP 同时支持本地 stdio 传输和远程 Streamable HTTP 传输，方便连接本地文件系统工具、IDE 工具，也方便连接远程 SaaS 工具。([Model Context Protocol](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports))

## 4. 不懂它会导致什么问题？

如果不懂 MCP，在面试和工程中容易出现这些问题：

- 以为 MCP 就是 Function Calling；
- 以为 MCP Server 就是模型服务；
- 分不清 Host、Client、Server；
- 不知道 Tools、Resources、Prompts 的区别；
- 不知道 MCP 是协议，不是 Agent 框架本身；
- 不理解 stdio / HTTP 传输差异；
- 设计 MCP Server 时只暴露一堆危险工具，不做权限和确认；
- 以为连接 MCP Server 后，模型可以直接、安全、无限制地操作外部系统。

一句话提醒：

> MCP 不是“一个大模型”，也不是“一个 Agent 框架”，而是 AI 应用与外部上下文/工具系统之间的标准连接协议。

------

# 三、核心概念拆解

## 1. MCP Host

- **概念名称：** MCP Host
- **它是什么：**
  MCP Host 是真正面向用户的 AI 应用，例如 Claude Desktop、Claude Code、Cursor、VS Code、ChatGPT 或你自己写的 Agent 应用。官方架构文档中，Host 被定义为协调和管理一个或多个 MCP Client 的 AI 应用。([Model Context Protocol](https://modelcontextprotocol.io/docs/learn/architecture))
- **它解决什么问题：**
  Host 负责管理用户会话、LLM、上下文、工具注册和最终交互体验。
- **它和其他部分的关系：**
  Host 不一定直接跟所有 MCP Server 通信，而是为每个 Server 创建一个 MCP Client，由 Client 维护连接。
- **面试中应该怎么说：**
  MCP Host 是 AI 应用本体，比如一个 IDE Agent 或聊天助手。它负责把 MCP Server 暴露出来的工具、资源、Prompt 整合进模型上下文，让模型能够使用这些能力。

------

## 2. MCP Client

- **概念名称：** MCP Client
- **它是什么：**
  MCP Client 是 Host 内部的连接组件。官方架构中，一个 Host 连接多个 MCP Server 时，通常会为每个 Server 创建一个专门的 MCP Client，并由这个 Client 维护对应连接。([Model Context Protocol](https://modelcontextprotocol.io/docs/learn/architecture))
- **它解决什么问题：**
  它负责协议通信：初始化、能力协商、列出工具、调用工具、读取资源、接收通知等。
- **它和其他部分的关系：**
  Host 通过 Client 访问 Server；Server 不直接嵌入 Host，而是通过 MCP 协议交互。
- **面试中应该怎么说：**
  MCP Client 可以理解为 Host 里的连接适配器，它负责和 MCP Server 说 MCP 协议，把外部能力转换成 Host 和 LLM 可用的工具上下文。

------

## 3. MCP Server

- **概念名称：** MCP Server
- **它是什么：**
  MCP Server 是对外暴露上下文和能力的程序，可以运行在本地，也可以运行在远程。它可以暴露 Tools、Resources、Prompts 等。官方文档把 MCP Server 定义为向 MCP Client 提供 context 的程序。([Model Context Protocol](https://modelcontextprotocol.io/docs/learn/architecture))
- **它解决什么问题：**
  它把某个具体系统的能力包装成标准 MCP 接口。

例如：

```text
GitHub MCP Server：暴露 issue、PR、repo 查询能力
Filesystem MCP Server：暴露文件读取/写入能力
Postgres MCP Server：暴露数据库查询能力
Figma MCP Server：暴露设计稿读取能力
```

- **它和其他部分的关系：**
  Server 不一定知道具体使用它的是 Claude、ChatGPT 还是 Cursor，它只需要按 MCP 协议提供能力。
- **面试中应该怎么说：**
  MCP Server 是外部系统的标准化适配层。它把某个系统的 API、文件、数据库或业务操作封装成 MCP primitives，供不同 AI 应用复用。

------

## 4. MCP Primitives：Tools / Resources / Prompts

- **概念名称：** MCP Primitives
- **它是什么：**
  MCP 中最核心的抽象是 primitives。官方架构文档说明，Server 侧核心 primitives 包括 Tools、Resources、Prompts；Tools 是可执行函数，Resources 是上下文数据源，Prompts 是可复用交互模板。([Model Context Protocol](https://modelcontextprotocol.io/docs/learn/architecture))
- **它解决什么问题：**
  它把外部能力分成三类：

```text
Tools：能执行动作
Resources：能提供上下文
Prompts：能提供模板
```

- **它和其他部分的关系：**
  Server 暴露 primitives，Client 发现 primitives，Host 把 primitives 整合给模型使用。
- **面试中应该怎么说：**
  MCP 不只是 Tool Calling，它还标准化了上下文资源和提示词模板。Tools 负责行动，Resources 负责提供背景信息，Prompts 负责复用交互模式。

------

## 5. Transport：stdio / Streamable HTTP

- **概念名称：** MCP Transport
- **它是什么：**
  Transport 是 MCP 消息的传输方式。MCP 当前标准传输包括 stdio 和 Streamable HTTP；消息用 JSON-RPC 编码，并要求 UTF-8。([Model Context Protocol](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports))
- **它解决什么问题：**
  stdio 适合本地进程通信，比如 Claude Desktop 启动一个本地文件系统 MCP Server；Streamable HTTP 适合远程服务，比如公司内部部署的数据库 MCP Server 或 SaaS MCP Server。官方架构说明 stdio 用标准输入输出做本地进程通信，Streamable HTTP 使用 HTTP POST，并可配合 SSE 进行流式能力。([Model Context Protocol](https://modelcontextprotocol.io/docs/learn/architecture))
- **它和其他部分的关系：**
  无论底层用 stdio 还是 HTTP，上层都是同一套 JSON-RPC 协议和 MCP primitives。
- **面试中应该怎么说：**
  Transport 解决的是 MCP Client 和 MCP Server 怎么通信的问题。本地工具通常用 stdio，远程服务通常用 Streamable HTTP。

------

## 6. JSON-RPC 与能力协商

- **概念名称：** JSON-RPC / Lifecycle / Capability Negotiation
- **它是什么：**
  MCP 使用 JSON-RPC 2.0 作为底层 RPC 协议，Client 和 Server 通过请求、响应、通知进行通信。MCP 还是一个有生命周期管理的有状态协议，需要初始化和能力协商。官方架构文档说明，初始化会协商协议版本、双方能力和身份信息。([Model Context Protocol](https://modelcontextprotocol.io/docs/learn/architecture))
- **它解决什么问题：**
  确保 Client 和 Server 互相知道：

```text
协议版本是否兼容
对方支持哪些能力
是否支持 tools / resources / prompts / notifications
```

- **它和其他部分的关系：**
  没有初始化和能力协商，Client 就不知道 Server 能提供什么，也不知道后续能不能调用某些方法。
- **面试中应该怎么说：**
  MCP 不是简单 HTTP API，而是一套基于 JSON-RPC 的状态化协议。连接建立后，Client 和 Server 会先做 initialize 和 capability negotiation，然后再进行工具发现、资源读取和工具调用。

------

# 四、底层原理 / 工作流程

## 1. 整体流程图

```text
用户输入
↓
MCP Host 接收用户请求
↓
Host 中的 LLM 判断是否需要外部能力
↓
MCP Client 连接一个或多个 MCP Server
↓
initialize：协议版本与能力协商
↓
tools/list、resources/list、prompts/list：发现能力
↓
Host 将可用能力注册给模型
↓
模型决定使用某个工具或资源
↓
MCP Client 发送 tools/call 或 resources/read
↓
MCP Server 执行真实逻辑或读取外部上下文
↓
MCP Server 返回结构化结果
↓
Host 把结果加入模型上下文
↓
模型生成最终回答
```

官方文档中的典型流程也是：先初始化连接，再通过 `tools/list` 做工具发现，之后通过 `tools/call` 执行工具，并把结果返回给 LLM 继续生成。([Model Context Protocol](https://modelcontextprotocol.io/docs/learn/architecture))

------

## 2. 每一步发生了什么？

### Step 1：Host 启动 MCP Client

例如你打开 Claude Desktop、Cursor 或自研 Agent。Host 会根据配置启动或连接 MCP Server：

```text
Host
↓
MCP Client for filesystem server
MCP Client for GitHub server
MCP Client for database server
```

如果是本地 Server，Host 可能通过 stdio 启动一个子进程；如果是远程 Server，则通过 Streamable HTTP 连接。MCP 传输文档说明，stdio 模式下 client 会把 MCP server 作为子进程启动，并通过 stdin/stdout 传递 JSON-RPC 消息。([Model Context Protocol](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports))

------

### Step 2：初始化与能力协商

Client 发送类似：

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2025-06-18",
    "capabilities": {},
    "clientInfo": {
      "name": "my-agent",
      "version": "1.0.0"
    }
  }
}
```

Server 返回自己支持的能力：

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "protocolVersion": "2025-06-18",
    "capabilities": {
      "tools": {},
      "resources": {},
      "prompts": {}
    },
    "serverInfo": {
      "name": "demo-mcp-server",
      "version": "1.0.0"
    }
  }
}
```

这一步解决：

```text
你是谁？
我是谁？
我们用哪个协议版本？
你支持哪些能力？
我后面能不能 tools/list？
我能不能 resources/read？
```

官方架构文档强调，initialize 的目的包括协议版本协商、能力发现和身份交换。([Model Context Protocol](https://modelcontextprotocol.io/docs/learn/architecture))

------

### Step 3：工具发现

Client 发送：

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/list"
}
```

Server 返回：

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "tools": [
      {
        "name": "search_repo",
        "description": "Search code in a repository",
        "inputSchema": {
          "type": "object",
          "properties": {
            "query": {
              "type": "string"
            }
          },
          "required": ["query"]
        }
      }
    ]
  }
}
```

工具对象通常包括 `name`、`description`、`inputSchema` 等字段；官方架构文档说明，`name` 是工具唯一标识，`description` 说明用途，`inputSchema` 用 JSON Schema 描述输入参数。([Model Context Protocol](https://modelcontextprotocol.io/docs/learn/architecture))

------

### Step 4：模型决定调用工具

用户问：

```text
帮我查一下项目里哪里使用了 Redis。
```

LLM 看到有一个 `search_repo` 工具，于是决定调用它：

```json
{
  "name": "search_repo",
  "arguments": {
    "query": "Redis"
  }
}
```

注意：这一步是 **LLM 层的 Tool Calling 决策**。

------

### Step 5：MCP Client 把调用转成 MCP 请求

MCP Client 向 MCP Server 发送：

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "search_repo",
    "arguments": {
      "query": "Redis"
    }
  }
}
```

官方架构文档中的工具执行请求也使用 `tools/call`，其中 `name` 必须与发现阶段返回的工具名匹配，`arguments` 必须符合对应 `inputSchema`。([Model Context Protocol](https://modelcontextprotocol.io/docs/learn/architecture))

------

### Step 6：MCP Server 执行真实逻辑

Server 内部可能做：

```python
def search_repo(query: str):
    # 搜索本地代码或远程 GitHub
    return matched_files
```

Server 返回结果：

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "Found Redis usage in cache.py and settings.py"
      }
    ]
  }
}
```

MCP 工具结果支持 content array，可以包含文本、图片、资源链接等多种内容类型。官方架构说明，工具响应中的 `content` 数组使 MCP 能返回多格式结果。([Model Context Protocol](https://modelcontextprotocol.io/docs/learn/architecture))

------

### Step 7：Host 把结果交给模型

Host 将工具结果作为上下文加入会话：

```text
工具 search_repo 返回：
Found Redis usage in cache.py and settings.py
```

模型基于结果回答：

```text
项目中 Redis 主要出现在 cache.py 和 settings.py。cache.py 里用于缓存用户会话，settings.py 里配置了 Redis 连接地址。
```

------

## 3. 关键机制

## 机制一：MCP 是协议层，不是模型层

MCP 本身不负责推理，也不负责决定调用哪个工具。

```text
LLM：负责理解用户意图和选择工具
MCP Client：负责按协议请求 Server
MCP Server：负责暴露工具、资源、Prompt 并执行逻辑
```

所以面试中要避免说：

> MCP 让模型直接调用工具。

更准确是：

> MCP 标准化了 AI 应用与外部工具/上下文系统之间的连接方式，模型是否调用工具由 Host / LLM / Agent 框架决定。

------

## 机制二：MCP 比 Tool Calling 更偏“生态互联”

Function Calling 是模型 API 层的能力：

```text
模型输出：我要调用 get_weather(city="Tokyo")
```

MCP 是工具服务协议层：

```text
Client 问 Server：你有哪些工具？
Server 回答：我有 get_weather
Client 请求：调用 get_weather
Server 返回：天气结果
```

所以二者关系是：

```text
Tool Calling：模型如何表达工具调用意图
MCP：工具如何被发现、连接、调用和返回结果
```

------

## 机制三：MCP 不只有 Tools

很多人一开始会把 MCP 理解成“标准化工具调用”，但这不完整。

MCP 的 Server 侧核心 primitives 包括：

```text
Tools：动作
Resources：上下文数据
Prompts：可复用模板
```

举例：

```text
Tools:
- query_database
- create_issue
- send_message

Resources:
- file://README.md
- postgres://schema/users
- github://repo/issues/123

Prompts:
- summarize_bug_report
- generate_pr_review
- explain_code_change
```

这说明 MCP 不只是“调用函数”，还包括“把上下文以标准方式提供给 AI 应用”。

------

## 机制四：MCP 是有状态协议

普通 REST API 往往是一次请求一次响应，而 MCP 通常有连接生命周期：

```text
initialize
↓
capability negotiation
↓
list tools/resources/prompts
↓
call/read/get
↓
notifications
↓
close
```

MCP 官方架构文档称其为 stateful protocol，并强调生命周期管理用于协商 Client 和 Server 支持的能力。([Model Context Protocol](https://modelcontextprotocol.io/docs/learn/architecture))

------

## 机制五：安全边界非常重要

MCP 官方规范也强调，由于 MCP 可能涉及任意数据访问和代码执行路径，实现者必须认真处理安全和信任问题。([Model Context Protocol](https://modelcontextprotocol.io/specification/2025-11-25))

尤其要注意：

- 工具是否应该暴露给模型；
- 用户是否知道模型正在调用什么工具；
- 写操作是否需要用户确认；
- 工具参数是否可信；
- 工具返回内容是否可能包含 Prompt Injection；
- 本地 MCP Server 是否只监听 localhost；
- 远程 MCP Server 是否有认证授权。

MCP 工具规范也建议应用提供 UI，让用户清楚知道哪些工具暴露给 AI，并在工具调用时显示明确提示，对操作进行确认。([Model Context Protocol](https://modelcontextprotocol.io/specification/draft/server/tools))

------

## 4. 最小可理解代码示例

下面先给一个极简伪代码，帮助你理解三层关系：

```python
# Host: AI 应用
class AgentHost:
    def __init__(self):
        self.mcp_clients = []

    def connect_server(self, server):
        client = MCPClient(server)
        client.initialize()
        self.mcp_clients.append(client)

    def collect_tools(self):
        tools = []
        for client in self.mcp_clients:
            tools.extend(client.list_tools())
        return tools


# Client: 负责 MCP 协议通信
class MCPClient:
    def __init__(self, server):
        self.server = server

    def initialize(self):
        return self.server.handle({
            "method": "initialize"
        })

    def list_tools(self):
        return self.server.handle({
            "method": "tools/list"
        })

    def call_tool(self, name, arguments):
        return self.server.handle({
            "method": "tools/call",
            "params": {
                "name": name,
                "arguments": arguments
            }
        })


# Server: 暴露外部能力
class MCPServer:
    def handle(self, request):
        if request["method"] == "tools/list":
            return [{"name": "get_weather"}]

        if request["method"] == "tools/call":
            return {"weather": "sunny"}
```

这个例子表达的是：

```text
Host 管理 Agent 和模型
Client 负责 MCP 协议
Server 暴露工具和上下文
```

------

# 五、结合具体例子理解

## 场景：你做了一个代码助手 Agent，希望它能读取本地项目文件并查询 GitHub Issue

假设你正在做一个类似 Cursor / Claude Code 的 AI 编程助手。用户问：

```text
帮我分析这个项目里 Redis 是怎么使用的，并看看 GitHub 上有没有相关 bug issue。
```

## 为什么需要 MCP？

这个任务需要两个外部能力：

```text
能力 1：读取本地项目文件
能力 2：查询 GitHub issue
```

如果没有 MCP，你可能要在你的 Agent 里分别写：

```text
filesystem adapter
github adapter
cursor adapter
claude adapter
chatgpt adapter
```

每换一个 Host 或框架都要重新适配。

有 MCP 后，可以拆成：

```text
Filesystem MCP Server：暴露 read_file、list_files、search_code
GitHub MCP Server：暴露 search_issues、get_pr、read_repo
你的 Agent Host：连接这两个 MCP Server
```

Anthropic 在 MCP 发布时也提到，MCP 的目标就是替代碎片化集成，用一个开放标准连接 AI 系统与数据源，并提供了 Google Drive、Slack、GitHub、Git、Postgres、Puppeteer 等预构建 Server 作为例子。([Anthropic](https://www.anthropic.com/news/model-context-protocol))

------

## 完整过程

### 第一步：Agent Host 启动

```text
你的 AI 编程助手启动
↓
读取 MCP 配置
↓
发现需要连接 filesystem server 和 github server
```

------

### 第二步：连接两个 MCP Server

```text
Host
├── MCP Client A → Filesystem MCP Server
└── MCP Client B → GitHub MCP Server
```

官方架构中，一个 Host 连接多个 Server 时，会为每个 Server 创建对应的 MCP Client。([Model Context Protocol](https://modelcontextprotocol.io/docs/learn/architecture))

------

### 第三步：初始化和能力发现

Filesystem Server 返回：

```text
tools:
- list_files
- read_file
- search_code

resources:
- file://README.md
- file://src/cache.py
```

GitHub Server 返回：

```text
tools:
- search_issues
- get_issue
- list_pull_requests
```

------

### 第四步：模型根据任务选择工具

用户问：

```text
帮我分析这个项目里 Redis 是怎么使用的，并看看 GitHub 上有没有相关 bug issue。
```

模型可能先调用：

```text
search_code(query="Redis")
```

再调用：

```text
read_file(path="src/cache.py")
```

然后调用：

```text
search_issues(query="Redis bug")
```

------

### 第五步：MCP Client 路由到对应 Server

```text
search_code → Filesystem MCP Server
read_file → Filesystem MCP Server
search_issues → GitHub MCP Server
```

------

### 第六步：Server 执行真实逻辑并返回结果

Filesystem Server 返回代码片段：

```text
Redis is used in cache.py for session cache.
```

GitHub Server 返回 issue：

```text
Issue #42: Redis connection timeout in production.
```

------

### 第七步：模型生成最终回答

模型整合结果：

```text
这个项目中 Redis 主要用于 session 缓存，核心逻辑在 src/cache.py。
同时 GitHub Issue #42 提到生产环境 Redis 连接超时，可能和连接池配置有关。
建议检查 settings.py 中的 Redis host、timeout 和 pool_size 配置。
```

## 这个例子体现的核心思想

> MCP 把“外部能力”从具体 AI 应用中抽离出来，变成标准 Server。AI 应用只需要作为 Host 连接 MCP Server，就可以发现工具、读取资源、执行动作，形成可复用的 Agent 工具生态。

------

# 六、和相似概念的区别

| 概念                            | 解决什么问题                                  | 核心思想                                                     | 优点                                   | 缺点                            | 适用场景                               |
| ------------------------------- | --------------------------------------------- | ------------------------------------------------------------ | -------------------------------------- | ------------------------------- | -------------------------------------- |
| Function Calling / Tool Calling | 模型如何结构化表达工具调用意图                | 模型输出工具名和参数，应用层执行                             | 简单直接，适合单应用内部工具           | 工具接入和发现通常依赖具体平台  | 天气查询、数据库查询、业务 API 调用    |
| MCP                             | AI 应用如何标准化连接外部工具、数据源和上下文 | Host-Client-Server 架构，Server 暴露 Tools / Resources / Prompts | 跨应用复用，生态标准化，适合多工具集成 | 架构更复杂，需要安全治理        | Agent、IDE、企业系统连接、AI 工具生态  |
| REST API                        | 普通软件系统之间如何通信                      | HTTP endpoint + request/response                             | 成熟、通用、易部署                     | 不是为 LLM 上下文和工具发现设计 | 传统后端服务、微服务通信               |
| Plugin / Extension              | 给某个应用扩展能力                            | 针对特定平台写扩展                                           | 集成体验好                             | 平台绑定强，迁移差              | 浏览器插件、IDE 插件、ChatGPT 插件     |
| Agent Framework                 | 如何组织模型规划、记忆、工具调用和执行循环    | 提供 Planner、Executor、Memory、Tool Registry                | 能快速构建 Agent 应用                  | 框架差异大，锁定风险            | LangGraph、AutoGen、CrewAI、自研 Agent |

## 面试中最容易被追问的区别

### 1. MCP 和 Function Calling 有什么区别？

推荐回答：

> Function Calling 是模型 API 层的能力，重点是模型如何输出工具调用请求；MCP 是协议层，重点是 AI 应用如何连接外部工具和上下文服务。Function Calling 解决“模型怎么点工具”，MCP 解决“工具服务怎么被发现、连接和调用”。

------

### 2. MCP 和 REST API 有什么区别？

推荐回答：

> REST API 是通用后端通信接口，而 MCP 是面向 AI 应用的上下文协议。MCP 除了调用工具，还包括工具发现、资源暴露、Prompt 模板、能力协商、通知机制等，更适合 Agent 动态发现和使用外部能力。

------

### 3. MCP 和 Agent 框架有什么区别？

推荐回答：

> MCP 不是 Agent 框架，它不负责规划、记忆或推理。Agent 框架负责组织模型如何思考和执行任务；MCP 负责把外部工具和上下文以标准方式暴露给 Agent 使用。两者通常是配合关系。

------

### 4. MCP Server 是不是模型服务？

推荐回答：

> 不是。MCP Server 通常不是 LLM Server，而是外部能力服务，比如文件系统、数据库、GitHub、Slack、浏览器、业务 API 的封装层。模型运行在 Host 侧或模型平台侧。

------

# 六、优点、缺点与适用场景

## 1. 优点

### 优点一：降低集成成本

过去每个 AI 应用都要单独对接每个系统。MCP 通过统一协议减少重复适配。Anthropic 发布 MCP 时强调，它用单一协议替代碎片化集成，使 AI 系统更容易访问所需数据。([Anthropic](https://www.anthropic.com/news/model-context-protocol))

### 优点二：提高工具复用性

一个 MCP Server 可以被多个 Host 使用：

```text
GitHub MCP Server
├── Claude Code
├── Cursor
├── VS Code
├── ChatGPT
└── 自研 Agent
```

### 优点三：不绑定单一模型厂商

MCP 的核心是协议，不是某个模型 API。只要 Host 支持 MCP，就可以连接同一个 Server。

### 优点四：支持更多上下文类型

MCP 不只有工具，还支持资源和提示词模板：

```text
Tools：执行动作
Resources：提供数据
Prompts：提供复用模板
```

### 优点五：适合 Agent 工程化

Agent 需要动态发现工具、连接多个系统、读取上下文、执行外部动作。MCP 提供了一套标准化的连接层。

------

## 2. 缺点

### 缺点一：比普通 Function Calling 更复杂

简单项目里，直接写 Python 函数工具就够了。引入 MCP 会多出：

```text
Server
Client
Transport
Protocol
Lifecycle
Capability negotiation
Security configuration
```

如果只是本地小 Demo，用 MCP 可能过度设计。

### 缺点二：安全治理要求更高

MCP Server 可能暴露文件系统、数据库、浏览器、Shell、企业系统。如果权限控制不当，风险很高。官方规范也强调 MCP 可能带来任意数据访问和代码执行路径，因此实现者必须认真处理安全和信任问题。([Model Context Protocol](https://modelcontextprotocol.io/specification/2025-11-25))

### 缺点三：工具过多会增加模型选择难度

MCP 让工具接入变容易，但工具越多，模型越容易选错。需要：

- 工具分组；
- tool filtering；
- 动态加载；
- 权限裁剪；
- 命名规范；
- tracing 和 eval。

OpenAI Agents SDK 文档也提到 MCP 工具过滤、tool name 冲突处理、失败格式化、tracing、caching 等工程配置问题。([OpenAI GitHub](https://openai.github.io/openai-agents-python/mcp/))

### 缺点四：协议标准化不等于生产可用

MCP 解决的是“怎么连接”，但不自动解决：

- 认证授权；
- 多租户隔离；
- 审计日志；
- 幂等；
- 超时重试；
- 工具调用预算；
- 结果质量评估；
- Prompt Injection 防御。

------

## 3. 适合什么场景？

适合：

- AI IDE / 编程助手；
- 企业内部 Agent 平台；
- 多数据源知识助手；
- 需要连接本地文件系统的桌面 AI 应用；
- 需要连接 GitHub、Slack、Notion、Postgres、Google Drive 等系统；
- 希望工具服务被多个 AI 应用复用；
- 希望自研 Agent 接入已有 MCP 生态。

------

## 4. 不适合什么场景？

不适合：

- 只有 1～2 个简单工具的小项目；
- 工具只在单一应用内部使用，不需要复用；
- 对安全边界没有设计的高风险写操作；
- 对延迟极其敏感且不需要协议层抽象的服务；
- 团队还没有能力维护额外 Server / Client / 配置 / 日志体系。

------

## 5. 常见工程权衡

### 权衡一：直接 Function Calling vs MCP

```text
小项目 / 单应用 / 少量工具 → 直接 Function Calling
多应用 / 多工具 / 需要生态复用 → MCP
```

### 权衡二：stdio vs Streamable HTTP

```text
本地工具、本地文件系统、桌面应用 → stdio
远程服务、企业 SaaS、多用户访问 → Streamable HTTP
```

官方传输文档说明 stdio 是标准输入输出通信，Streamable HTTP 使用 HTTP POST / GET，并可配合 SSE 支持流式消息。([Model Context Protocol](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports))

### 权衡三：暴露细粒度工具 vs 粗粒度工具

```text
细粒度工具：灵活，但调用链长，模型容易组合错
粗粒度工具：稳定，但灵活性低
```

例如：

```text
细粒度：
list_files
read_file
search_file
write_file

粗粒度：
analyze_project_for_keyword
```

### 权衡四：能力开放 vs 安全控制

工具越开放，Agent 越强；但越容易出事故。尤其是：

- 文件写入；
- shell 执行；
- 数据库修改；
- 发邮件；
- 调用支付接口。

------

# 七、常见面试题与标准回答

## Q1：什么是 MCP？

**面试官想考察什么：**
你是否能用一句话讲清 MCP 的定位。

**推荐回答：**
MCP，全称 Model Context Protocol，是一个用于连接 AI 应用和外部工具、数据源、上下文系统的开放协议。它通过 Host-Client-Server 架构，让 MCP Server 标准化暴露 Tools、Resources、Prompts，AI 应用通过 MCP Client 发现和调用这些能力。

**如果继续追问，可能会问：**
MCP 是不是一个 Agent 框架？

**进一步回答：**
不是。MCP 是协议层，负责连接外部上下文和工具；Agent 框架负责规划、记忆、执行循环和模型调度。两者可以配合使用。

------

## Q2：MCP 解决了什么问题？

**面试官想考察什么：**
你是否理解 MCP 的工程价值。

**推荐回答：**
它解决的是 AI 应用接入外部系统时的碎片化问题。没有 MCP 时，每个 AI 应用对每个工具都要单独写适配器；有 MCP 后，可以把外部系统封装成 MCP Server，让不同 Host 通过统一协议连接，降低重复集成成本，提高工具复用性。

**如果继续追问，可能会问：**
为什么不直接调 REST API？

**进一步回答：**
REST API 是通用后端接口，但不提供面向 LLM 的工具发现、资源暴露、Prompt 模板、能力协商和通知机制。MCP 是面向 AI 应用上下文接入设计的协议。

------

## Q3：MCP 的核心架构是什么？

**面试官想考察什么：**
你是否掌握 Host / Client / Server。

**推荐回答：**

```text
MCP Host：AI 应用本体，例如 Claude、Cursor、自研 Agent
MCP Client：Host 内部负责协议连接的组件
MCP Server：外部工具或数据源的标准化封装服务
```

Host 可以连接多个 Server，并为每个 Server 创建对应 Client。

**如果继续追问，可能会问：**
为什么要区分 Host 和 Client？

**进一步回答：**
Host 管理用户会话、LLM 和整体应用逻辑；Client 负责和某个具体 MCP Server 的协议通信。这样一个 Host 可以同时管理多个 MCP 连接。

------

## Q4：MCP 中 Tools、Resources、Prompts 有什么区别？

**面试官想考察什么：**
你是否理解 MCP 不只是工具调用。

**推荐回答：**

```text
Tools：可执行动作，比如查数据库、调用 API、执行计算
Resources：上下文数据，比如文件内容、数据库 schema、日志、文档
Prompts：可复用提示词模板，比如代码审查模板、Bug 总结模板
```

**如果继续追问，可能会问：**
为什么要有 Resources，而不是全部做成 Tools？

**进一步回答：**
Tools 更像动作，Resources 更像可读取的上下文。把文档、文件、数据库 schema 作为资源暴露，可以让 AI 应用更清晰地区分“读上下文”和“执行动作”，也更利于权限和 UI 管理。

------

## Q5：MCP 和 Function Calling 有什么区别？

**面试官想考察什么：**
这是最高频问题。

**推荐回答：**
Function Calling 是模型 API 层能力，解决模型如何输出工具名和参数；MCP 是协议层能力，解决 AI 应用如何发现、连接和调用外部工具服务。Function Calling 偏“模型怎么点工具”，MCP 偏“工具生态怎么标准化接入”。

**如果继续追问，可能会问：**
它们能不能一起用？

**进一步回答：**
可以。实际系统里，Host 先通过 MCP 从 Server 获取工具列表，然后把这些工具注册给模型。模型通过 Function Calling 选择工具，Host 再把调用路由成 MCP 的 `tools/call` 请求。

------

## Q6：MCP 的典型调用流程是什么？

**面试官想考察什么：**
你是否理解协议流程。

**推荐回答：**

```text
Host 启动
↓
创建 MCP Client
↓
连接 MCP Server
↓
initialize 能力协商
↓
tools/list 或 resources/list 发现能力
↓
模型决定使用某个工具或资源
↓
Client 发送 tools/call 或 resources/read
↓
Server 执行并返回结果
↓
Host 把结果交给模型生成回答
```

**如果继续追问，可能会问：**
为什么需要 tools/list？

**进一步回答：**
因为 MCP Server 的能力可能是动态的。Client 需要先发现当前可用工具和参数 schema，再把它们提供给模型使用。

------

## Q7：MCP 使用什么通信协议？

**面试官想考察什么：**
你是否知道底层实现。

**推荐回答：**
MCP 使用 JSON-RPC 2.0 作为消息格式，支持请求、响应和通知。传输层主要有 stdio 和 Streamable HTTP：stdio 适合本地进程通信，Streamable HTTP 适合远程 Server。官方规范说明 MCP 使用 JSON-RPC 编码消息，并定义了 stdio 和 Streamable HTTP 两种标准传输机制。([Model Context Protocol](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports))

**如果继续追问，可能会问：**
为什么不是普通 REST？

**进一步回答：**
因为 MCP 需要更强的双向交互和状态管理，比如初始化、能力协商、通知、进度、取消、动态工具列表变化等。JSON-RPC 更适合表达方法调用式协议。

------

## Q8：如何设计一个 MCP Server？

**面试官想考察什么：**
你是否能落地实现。

**推荐回答：**
我会先确定这个 Server 要暴露哪些系统能力，然后将其拆分成 Tools、Resources、Prompts。对每个 Tool 设计清晰的 name、description 和 inputSchema；对高风险写操作加入权限校验和用户确认；然后选择传输方式，本地工具用 stdio，远程服务用 Streamable HTTP；最后加日志、错误处理、超时和测试。

**如果继续追问，可能会问：**
工具粒度怎么设计？

**进一步回答：**
高频、稳定、风险明确的操作可以做成粗粒度工具；需要组合灵活性的操作可以做成细粒度工具。但工具过细会增加模型规划难度，工具过粗会降低可组合性，需要根据任务复杂度权衡。

------

## Q9：MCP 有哪些安全风险？

**面试官想考察什么：**
你是否理解 Agent 工程安全。

**推荐回答：**
MCP 的风险主要来自它连接了真实外部系统。风险包括：工具参数错误、越权访问、Prompt Injection、工具返回内容污染上下文、高风险写操作误执行、本地 Server 暴露到公网、远程 Server 认证不足等。需要通过权限控制、参数校验、工具白名单、用户确认、日志审计、Origin 校验和认证机制来控制。

**如果继续追问，可能会问：**
本地 HTTP MCP Server 为什么有风险？

**进一步回答：**
如果本地 MCP Server 绑定到 `0.0.0.0` 或不校验 Origin，远程网页可能通过 DNS rebinding 等方式尝试访问本地服务。MCP 传输文档也要求 Streamable HTTP 实现应验证 Origin，本地运行时应绑定 localhost，并实现认证。([Model Context Protocol](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports))

------

## Q10：MCP 在 Agent 系统中处于哪一层？

**面试官想考察什么：**
你是否能从系统架构角度定位 MCP。

**推荐回答：**

```text
LLM：负责理解和生成
Agent Framework：负责规划、记忆、执行循环
Tool Calling：负责模型输出工具调用意图
MCP：负责标准化连接外部工具和上下文服务
External Systems：数据库、文件、GitHub、Slack、业务 API
```

**如果继续追问，可能会问：**
MCP 是否会替代 LangChain / LangGraph？

**进一步回答：**
不会。MCP 和 LangChain / LangGraph 不是同一层。LangGraph 负责 Agent workflow 编排，MCP 负责工具和上下文的标准接入。LangGraph 可以把 MCP Server 暴露的工具作为节点或工具使用。

------

# 八、面试回答模板

你可以这样在面试中回答：

> MCP，全称 Model Context Protocol，可以理解为 AI 应用连接外部工具和上下文系统的标准协议。它解决的是 Agent 工程中工具接入碎片化的问题：过去每个 AI 应用要对每个外部系统单独写适配器，比如 GitHub、数据库、文件系统、Slack 等；有了 MCP 后，可以把这些外部系统封装成 MCP Server，然后 Claude、Cursor、ChatGPT 或自研 Agent 这类 MCP Host 都能通过统一协议连接使用。
>
> MCP 的核心架构是 Host、Client、Server。Host 是 AI 应用本体，Client 是 Host 内部负责和 Server 通信的组件，Server 是暴露外部能力的服务。Server 可以暴露三类核心能力：Tools、Resources、Prompts。Tools 用来执行动作，比如查数据库或调用 API；Resources 用来提供上下文，比如文件内容或数据库 schema；Prompts 是可复用的提示词模板。
>
> MCP 的底层通信基于 JSON-RPC，常见传输方式有 stdio 和 Streamable HTTP。典型流程是：Host 启动 MCP Client，连接 Server，先进行 initialize 和能力协商，然后通过 tools/list 发现工具，通过 tools/call 调用工具，最后把 Server 返回结果交给模型生成回答。
>
> 它和 Function Calling 的区别是：Function Calling 解决模型如何结构化表达“我要调用哪个工具”；MCP 解决这些工具和上下文服务如何被 AI 应用标准化发现、连接和调用。真实系统里二者通常配合使用：Host 通过 MCP 获取工具列表，再把工具注册给模型，模型选择工具后，Host 把调用路由到 MCP Server。
>
> 工程上 MCP 的优势是复用性和生态兼容性强，但也带来安全和治理问题，比如权限控制、参数校验、工具注入、Prompt Injection、高风险写操作确认、日志审计等。因此我理解 MCP 不只是“能调用工具”，更重要的是把 Agent 的外部能力接入做成可复用、可治理、可扩展的协议层。

------

# 九、学习检查

先只给题目，你回答后，我可以从面试官角度帮你纠正和补充。

## 题 1

请用自己的话解释：**MCP 和 Function Calling 的区别是什么？**
要求必须提到“模型 API 层”和“协议层”。

## 题 2

请画出 MCP 的 Host / Client / Server 架构，并解释为什么一个 Host 连接多个 Server 时，通常会有多个 Client。

## 题 3

追问型题目：如果你要做一个 GitHub MCP Server，你会把哪些能力设计成 Tools，哪些能力设计成 Resources？为什么？

## 题 4

请解释 stdio 和 Streamable HTTP 两种 MCP transport 的区别，并说明它们分别适合什么场景。

## 题 5

追问型题目：如果 MCP Server 暴露了 `delete_file`、`send_email`、`query_database` 三个工具，你会如何做安全控制？从参数校验、权限控制、用户确认、日志审计四个角度回答。

# 10、个人总结

MCP协议解决的主要问题是，AI应用和外部工具之间集成的成本的问题。如果没有MCP协议，一个AI应用如果需要集成N个外部工具，就需要写N份集成代码，然后有M个应用就一共需要写NxM个集成适配的代码。使用MPC之后，通过统一的初始化，发现，调用和返回，降低了连接层和协议层的重复适配成本。

我理解 MCP 的核心价值是降低 AI 应用接入外部工具和数据源的集成成本。没有 MCP 时，如果有 N 个外部服务、M 个 AI 应用，理论上可能需要写 N×M 套适配逻辑。比如 Claude、Cursor、自研 Agent 都想接 GitHub、Postgres、Notion，就需要分别适配。

MCP 的作用是把这个过程标准化。外部服务只需要实现一个 MCP Server，把自己的 Tools、Resources、Prompts 暴露出来；AI 应用只需要实现 MCP Client，就可以通过统一的初始化、能力发现、工具调用和结果返回流程来使用这些能力。这样整体集成复杂度可以从 N×M 降到接近 N+M。

所以我认为 MCP 本质上是一个面向 AI 应用的应用层通信协议，它解决的是 AI Host / Client 如何与外部工具服务、数据源和上下文服务进行标准化交流的问题。它和 Function Calling 不在同一层：Function Calling 解决模型如何表达“我要调用哪个工具”，而 MCP 解决这些工具服务如何被发现、连接和调用。
