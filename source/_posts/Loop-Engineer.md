---
title: Loop Engineer
date: 2026-07-03 17:41:42
tags: [Agent,Vibe-Coding]
---

vibe coding是这样的，你学的越晚学的越早。Loop Engineering又是啥（当然过一阵子可能就不是啥了）。既然选择了让驴来拉磨，那就贯彻到底喽，我们再来使用一个自动化的鞭子来抽驴子吧！（我想在前面挂一个胡萝卜可能更加人道一点，但是鞭子感觉更加符合意思一些。总之，"自动抽打机器"也不是那么简单的,就像SM也并不是一个打一个挨一样，力度，部位，方式，时机都是不得不考虑的因素。

## 1. 没有 Loop 的时候会有什么问题？

### 场景一：Coding Agent 只能靠人一步步“喂提示”

没有 loop 时，开发流程通常是：

```text
用户：帮我实现功能 A
Agent：写一版代码
用户：运行测试失败了，请修
Agent：修一版
用户：还有 lint 错误
Agent：再修
用户：页面不对，你打开浏览器看看
Agent：继续修
```

问题是人类一直在充当“控制循环”：

* 人类负责判断是否完成；
* 人类负责发现错误；
* 人类负责重新提示；
* 人类负责把测试结果反馈给 Agent；
* 人类负责决定下一步做什么。

这会导致 Agent 很难完成长任务。它看起来会写代码，但实际上每一步都需要人推动。ZeroEntropy 对 Agent Loop 的描述也指出，Agent 的关键不只是一次回答，而是能反复执行 `perceive → think → act → observe → repeat` 的运行脚手架。[ZeroEntropy Agent Loop](https://www.zeroentropy.dev/concepts/agent-loop/)

### 场景二：研究型 Agent 容易停在“第一版答案”

比如你让 Agent 调研一个论文方向。如果没有 loop，它可能：

* 搜索一次就总结；
* 没有检查来源是否可靠；
* 没有发现信息冲突；
* 没有补充缺失论文；
* 没有根据初步结论继续追问。

结果是输出看起来完整，但其实缺少自我校验。对于 DeepResearch 类 Agent，单轮 prompt 很难完成“计划、搜索、阅读、反思、补充、总结”的完整过程。

### 场景三：客服/运维/CI 这类重复任务无法稳定自动化

例如：

* 每天检查 CI 失败；
* 自动整理 GitHub Issue；
* 监控用户反馈；
* 定时生成日报；
* 处理 Slack 消息；
* 跟踪线上报错。

没有 loop 时，Agent 只能被动响应一次请求。它不会自动发现任务，不会持续观察状态，也不会在失败后重新尝试。Loop Engineering 的价值就在于把 Agent 从“一次性助手”变成“可持续运行的工作流”。[Loop Engineering Guide](https://loopengineering.app/guides/what-is-loop-engineering/)

## 2. Loop 是如何解决这些问题的？

Loop 的核心是把人类手动推动的过程，变成系统自动推动的过程。

一个典型 Agent loop 可以表示为：

```mermaid
flowchart TD
    A["目标 Goal"] --> B["获取上下文 Context"]
    B --> C["计划下一步 Plan"]
    C --> D["执行动作 Act"]
    D --> E["观察结果 Observe"]
    E --> F["验证是否完成 Verify"]
    F -->|未完成| C
    F -->|完成| G["停止并输出结果"]
    F -->|不确定/高风险| H["请求人类介入"]
```

Loop 解决问题的方式主要有五点。

### 2.1 把“下一步做什么”交给系统判断

没有 loop 时，用户要不断告诉 Agent 下一步。
有 loop 后，Agent 根据观察结果自动决定：

* 是继续搜索；
* 还是修改代码；
* 还是运行测试；
* 还是回滚；
* 还是请求用户确认；
* 还是停止。

这使 Agent 可以处理更长链路的任务。

### 2.2 把“是否完成”变成可验证条件

好的 loop 不应该让 Agent 自己说“我觉得完成了”，而应该有明确验证。

例如 Coding Agent：

```text
完成条件 = 单元测试通过 + lint 通过 + 构建成功 + 关键页面截图正常
```

研究 Agent：

```text
完成条件 = 至少引用 8 篇相关论文 + 覆盖 baseline + 给出研究空隙 + 标明不确定性
```

客服 Agent：

```text
完成条件 = 用户问题被分类 + 检索知识库 + 给出答案 + 标记是否需要人工接管
```

Eesel AI 的文章也强调，loop 的关键杠杆包括工具、停止条件、记忆、验证方式和安全护栏，而不是单纯优化一句 prompt。[Eesel AI](https://www.eesel.ai/blog/loop-engineering)

### 2.3 把失败变成反馈

没有 loop 时，失败通常意味着用户重新提问。
有 loop 后，失败会进入下一轮上下文：

```text
测试失败 → 读取错误日志 → 定位原因 → 修改代码 → 再运行测试
```

这就是闭环。

### 2.4 把经验沉淀为记忆

Loop 不只是重复执行，还要“越跑越懂项目”。

例如：

* 把项目规范写入 `CLAUDE.md` / `AGENTS.md`；
* 把常见错误写入 memory；
* 把工具使用方式写成 skill；
* 把失败案例写进 eval；
* 把用户偏好写入长期记忆。

这能避免 Agent 每次从零开始。

### 2.5 把人类从“操作员”变成“监督者”

没有 loop 时，人类是键盘旁边的操作员。
有 loop 后，人类更像 reviewer 或 manager：

* 设定目标；
* 设定边界；
* 审批高风险操作；
* 审查最终结果；
* 调整 loop 规则。

Business Insider 对近期 Loop Engineering 趋势的报道也提到，Loop 的价值在于让 Agent 持续工作直到目标完成，但同时需要工程师设计好自动化、worktree、skills、plugins/connectors、sub-agents 等支撑结构。[Business Insider](https://www.businessinsider.com/what-are-loops-ai-engineering-tips-2026-6)

## 3. Loop 的最佳实践

### 3.1 明确目标和停止条件

不要只写：

```text
帮我优化这个项目
```

更好的写法是：

```text
目标：修复登录页面的表单校验问题。
完成条件：
1. 相关单元测试通过；
2. npm run lint 通过；
3. 登录失败时显示错误提示；
4. 不修改无关模块；
5. 如果 5 轮内无法解决，请停止并汇报阻塞原因。
```

Loop 必须有 stop condition，否则容易无限循环、浪费 token，甚至越改越乱。

### 3.2 每一轮都要有可观察结果

Loop 的关键不是“反复问模型”，而是每一轮都要产生可观察信号：

* 测试结果；
* 编译结果；
* 页面截图；
* API 返回；
* 用户反馈；
* 日志；
* diff；
* benchmark；
* eval 分数。

没有观察信号，loop 就会变成“自言自语”。

### 3.3 引入验证器，而不是只靠模型自评

验证优先级建议：

| 验证方式                  | 可信度 |
| --------------------- | --: |
| 单元测试 / 集成测试           |   高 |
| 编译 / lint / typecheck |   高 |
| 浏览器截图 / UI 自动化        |  中高 |
| 规则检查器                 |  中高 |
| LLM-as-judge          |   中 |
| Agent 自己说完成           |   低 |

越是工程任务，越应该使用外部验证器。

### 3.4 控制 loop 预算

必须限制：

* 最大轮数；
* 最大 token；
* 最大时间；
* 最大工具调用次数；
* 最大文件修改范围；
* 最大并发 Agent 数量。

例如：

```text
最多执行 8 轮。
如果连续 2 轮没有实质进展，停止并总结原因。
如果需要删除文件或修改配置，先请求确认。
```

### 3.5 保持上下文干净

长 loop 很容易出现 context rot，也就是上下文里堆满：

* 失败尝试；
* 过期计划；
* 大量无用日志；
* 重复工具输出；
* 错误假设。

解决方式：

* 每轮只保留关键观察；
* 大日志落盘，只摘要进入上下文；
* 定期压缩历史；
* 区分短期 scratchpad 和长期 memory；
* 不把失败推理永久写入记忆。

### 3.6 区分不同类型的记忆

不是所有信息都应该继承到下一轮。

| 信息类型     | 是否持久化   |
| -------- | ------- |
| 当前任务目标   | 是       |
| 测试失败日志摘要 | 当前任务内保留 |
| 项目架构规范   | 长期保留    |
| 模型的一次猜测  | 不建议保留   |
| 用户明确偏好   | 可长期保留   |
| 临时错误路径   | 任务结束后清理 |

### 3.7 高风险操作必须有人类介入

例如：

* 删除文件；
* 修改数据库；
* 发布部署；
* 发送邮件；
* 花钱调用 API；
* 访问敏感文件；
* 大规模重构；
* 修改安全配置。

Loop 的目标不是完全无人监管，而是把人类放在关键决策点。

### 3.8 使用 worktree / sandbox 隔离执行

Coding Agent loop 很容易并发修改文件。推荐：

* 每个 Agent 使用独立 worktree；
* 每个 loop 使用独立 sandbox；
* 修改完成后通过 diff 合并；
* 测试通过后再进入主分支；
* 失败直接丢弃工作区。

这也是当前 Coding Agent 工程中非常重要的实践。

### 3.9 给 loop 定义明确的终态

一个成熟 loop 不应该只有“成功/失败”，可以设计为：

| 终态                    | 含义              |
| --------------------- | --------------- |
| `SUCCESS`             | 验证通过，任务完成       |
| `BLOCKED`             | 缺少权限、信息或依赖      |
| `NEED_HUMAN_APPROVAL` | 需要用户确认高风险操作     |
| `NO_PROGRESS`         | 多轮无实质进展         |
| `BUDGET_EXCEEDED`     | 超过时间/token/轮数预算 |
| `PARTIAL_SUCCESS`     | 完成部分目标，剩余问题明确   |

## 4. 相关的技术演进路线

Loop Engineering 不是凭空出现的，它可以看作 Agent 工程自然演进的下一层。

### 阶段一：Prompt Engineering

重点是写好单次提示词。

```text
人类写 prompt → 模型回答
```

特点：

* 适合单轮问答；
* 成本低；
* 但无法稳定处理长任务。

### 阶段二：Context Engineering

重点变成“给模型什么上下文”。

```text
用户问题 + RAG 文档 + 历史记忆 + 工具说明 → 模型回答
```

解决的问题：

* 模型不知道项目背景；
* 模型缺少外部知识；
* 模型容易幻觉。

### 阶段三：Harness Engineering

重点是给模型配工具和护栏。

```text
LLM + 工具调用 + 权限控制 + 日志 + 错误处理
```

解决的问题：

* 模型不能行动；
* 工具调用不安全；
* 执行过程不可观测；
* 失败无法恢复。

### 阶段四：Agent Loop

重点是让 Agent 能够多步行动。

```text
Think → Act → Observe → Think → Act → Observe
```

典型代表是 ReAct 模式，即推理和行动交替进行。HLD Handbook 对 Agent 架构的总结中也把 ReAct、Reflection、Planning、Tool Use、Memory 视为现代 Agent 的核心模式。[HLD Handbook](https://hld.handbook.academy/curriculum/ai-ml-system-design/ai-agent-architectures/)

### 阶段五：Loop Engineering

重点从“让 Agent 能循环”变成“设计一个可靠的循环系统”。

它关心：

* 什么时候触发；
* 目标是什么；
* 读取什么上下文；
* 调用哪些工具；
* 如何验证；
* 失败如何处理；
* 什么信息进入记忆；
* 什么时候停止；
* 什么时候找人。

### 阶段六：Multi-Agent / Scheduled Loop / Continuous Evaluation

更进一步，loop 会演化成多个 Agent 之间的协作系统：

```text
Planner Loop → Coder Loop → Reviewer Loop → Tester Loop → Human Approval
```

或者：

```text
定时扫描 Issue → 自动分类 → 分配 Agent → 修复 → 测试 → 提 PR
```

TechCrunch 对近期 “loopy” 趋势的报道中也提到，AI 开发正在从“人提示 Agent”转向“Agent 提示 Agent、循环驱动工作”的形态。[TechCrunch](https://techcrunch.com/2026/06/22/the-ai-world-is-getting-loopy/)

## 5. 参考链接

| 主题                                                 | 链接                                                                                                            |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Loop Engineering 定义与反馈闭环                           | [What Is Loop Engineering? AI Agent Feedback Loops Explained](https://makefun.ai/loop-engineering/)           |
| Loop Engineering 四层结构                              | [What Is Loop Engineering?](https://loopengineering.app/guides/what-is-loop-engineering/)                     |
| Loop Engineering 与客服/Agent 实践                      | [Eesel AI: Loop Engineering](https://www.eesel.ai/blog/loop-engineering)                                      |
| Agent Loop 基础概念                                    | [ZeroEntropy: Agent Loop](https://www.zeroentropy.dev/concepts/agent-loop/)                                   |
| Agent 架构：ReAct、Reflection、Planning、Tool Use、Memory | [AI Agent Architectures](https://hld.handbook.academy/curriculum/ai-ml-system-design/ai-agent-architectures/) |
| Loop Engineering 行业趋势报道                            | [Business Insider](https://www.businessinsider.com/what-are-loops-ai-engineering-tips-2026-6)                 |
| Loop 趋势与 Claude Code                               | [TechCrunch: The AI world is getting loopy](https://techcrunch.com/2026/06/22/the-ai-world-is-getting-loopy/) |
| Loop specification 学术化定义                           | [Stop Hand-Holding Your Coding Agent](https://arxiv.org/abs/2607.00038)                                       |
