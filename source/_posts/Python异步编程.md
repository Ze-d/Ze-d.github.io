---
title: Python异步编程
date: 2026-06-18 09:10:22
tags: python
---

# Python 异步编程完整教程

## 0. 先建立一句话认知

**Python 异步编程解决的是：程序在等待 I/O 时浪费时间的问题。**

它通过：

```text
协程 coroutine
+
await 主动让出控制权
+
事件循环 event loop 调度任务
+
非阻塞 I/O
```

让一个线程可以同时管理很多个 I/O 任务。

------

# 1. 基本概念

## 1.1 coroutine：协程

**协程是可以暂停、恢复执行的函数**。

使用async关键字定义协程函数：

```python
async def hello():
    return "hello"
```

调用协程函数：

```python
coro = hello()
```

注意：这时函数还没有真正执行，只是返回了一个 **coroutine object**。有两种方式可以执行协程函数。

1.作为一个waitable对象执行，同时让出线程控制权：

```python
result = await hello()
```

2.交给事件循环执行：

```python
asyncio.run(hello())
```

------

## 1.2 async def：定义异步函数

`async def` 用来定义协程函数。

```python
async def get_user():
    return {"name": "Alice"}
```

它和普通函数最大的区别是：

普通函数：

```python
def f():
    return 1

x = f()  # 立即执行
```

异步函数：

```python
async def f():
    return 1

x = f()  # 不会立即执行，只得到 coroutine 对象
```

面试中可以这样说：

> `async def` 定义的是协程函数，调用后得到协程对象。协程对象必须被 `await`，或者被包装成 `Task` 交给事件循环，才会真正运行。并且只有在async函数中才可以使用await关键字。

------

## 1.3 await：等待并让出控制权

`await` 的含义不是简单“阻塞等待”。

它真正做的是：

```text
当前协程暂停
↓
把控制权还给事件循环
↓
事件循环去运行其他任务
↓
被 await 的任务完成
↓
当前协程恢复执行
```

示例：

```python
async def download():
    print("start download")
    await asyncio.sleep(2)
    print("finish download")
```

在 `await asyncio.sleep(2)` 期间，当前协程不占着事件循环，**其他协程可以继续运行**。那么其他协程是怎么继续运行的？

------

## 1.4 event loop：事件循环

事件循环是异步程序的调度核心：**它通过循环检测哪些任务可以运行，持续运行任务直到await或者执行完成，再切换到其他任务。**

可以把它理解成一个调度器：

```text
事件循环启动
↓
检查哪些任务可以运行
↓
运行某个任务
↓
任务遇到 await 后挂起
↓
事件循环切换到其他任务
↓
I/O 完成后恢复之前挂起的任务
```

伪代码：

```python
while True:
    ready_tasks = get_ready_tasks()
    for task in ready_tasks:
        task.run_until_next_await()
	##如果io完成饿了，就把这些任务恢复
    completed_io = check_io_events()
    resume_related_tasks(completed_io)
```

当然，真实实现更复杂，现在这么理解就够了。

------

## 1.5 Task：任务

协程本身只是一个“可执行对象”，而 Task 是把协程提交给事件循环调度后的对象。

```python
task = asyncio.create_task(fetch_data("A", 1))
```

区别：

```python
coro = fetch_data("A", 1)
```

这只是创建协程对象。

```python
task = asyncio.create_task(fetch_data("A", 1))
```

这会把协程注册到事件循环中，使它可以并发运行。

------

# 2. asyncio 程序的基本结构

最常见结构：

```python
import asyncio


async def main():
    print("hello")
    await asyncio.sleep(1)
    print("world")


asyncio.run(main())
```

执行流程：

```text
asyncio.run(main())
↓
创建事件循环
↓
执行 main 协程
↓
遇到 await，挂起 main
↓
事件循环等待 sleep 完成
↓
恢复 main
↓
main 执行结束
↓
关闭事件循环
```

注意：

```python
asyncio.run(main())
```

一般只在程序入口调用一次。

不要在已经运行的事件循环里再次调用 `asyncio.run()`。例如 Jupyter Notebook、FastAPI、某些异步框架内部已经有事件循环，这时应该直接 `await main()`。

------

# 3. 最小 Demo：同步 vs 异步

新建文件：

```bash
async_basic_demo.py
```

写入：

```python
import asyncio
import time


def sync_task(name: str, delay: int):
    print(f"[sync] {name} start")
    time.sleep(delay)
    print(f"[sync] {name} done")
    return name


async def async_task(name: str, delay: int):
    print(f"[async] {name} start")
    await asyncio.sleep(delay)
    print(f"[async] {name} done")
    return name


def run_sync():
    start = time.perf_counter()

    sync_task("A", 1)
    sync_task("B", 2)
    sync_task("C", 3)

    print(f"sync total: {time.perf_counter() - start:.2f}s")


async def run_async():
    start = time.perf_counter()

    results = await asyncio.gather(
        async_task("A", 1),
        async_task("B", 2),
        async_task("C", 3),
    )

    print(results)
    print(f"async total: {time.perf_counter() - start:.2f}s")


if __name__ == "__main__":
    print("----- sync -----")
    run_sync()

    print("----- async -----")
    asyncio.run(run_async())
```

运行：

```bash
python async_basic_demo.py
```

你会看到：

```text
sync total: 6.00s
async total: 3.00s
```

这就是异步最核心的价值：**重叠 I/O 等待时间**。

------

# 4. 常见用法一：顺序 await 和并发 await

## 4.1 顺序 await

```python
import asyncio
import time


async def fetch(name, delay):
    print(f"{name} start")
    await asyncio.sleep(delay)
    print(f"{name} done")
    return name


async def main():
    start = time.perf_counter()

    await fetch("A", 1)
    await fetch("B", 2)
    await fetch("C", 3)

    print(f"total: {time.perf_counter() - start:.2f}s")


asyncio.run(main())
```

耗时约 6 秒。

因为它是：

```text
等 A
↓
等 B
↓
等 C
```

虽然函数是 async，但执行方式仍然是顺序的。**因为这里并没有将Task交给EventLoop执行，所以其实没有进行协程之间的调度。**

------

## 4.2 并发 await：asyncio.gather

```python
import asyncio
import time


async def fetch(name, delay):
    print(f"{name} start")
    await asyncio.sleep(delay)
    print(f"{name} done")
    return name


async def main():
    start = time.perf_counter()

    results = await asyncio.gather(
        fetch("A", 1),
        fetch("B", 2),
        fetch("C", 3),
    )

    print(results)
    print(f"total: {time.perf_counter() - start:.2f}s")


asyncio.run(main())
```

耗时约 3 秒。

官方文档中，`asyncio.gather()` 用于并发运行多个 awaitable；如果传入的是 coroutine，会被自动调度为 Task，返回结果顺序与传入顺序一致。([Python documentation](https://docs.python.org/3/library/asyncio-task.html))。这种方法本质上也是在将coroutine交给event loop来执行。

------

# 5. 常见用法二：create_task

`asyncio.create_task()` 用于把协程包装成 Task，并让它开始被事件循环调度。

## 5.1 基本用法

```python
import asyncio


async def worker(name, delay):
    print(f"{name} start")
    await asyncio.sleep(delay)
    print(f"{name} done")
    return name


async def main():
    task1 = asyncio.create_task(worker("A", 2))
    task2 = asyncio.create_task(worker("B", 1))

    print("tasks created")

    result1 = await task1
    result2 = await task2

    print(result1, result2)


asyncio.run(main())
```

输出类似：

```text
tasks created
A start
B start
B done
A done
A B
```

------

## 5.2 create_task 和直接 await 的区别

直接 await：

```python
await worker("A", 2)
await worker("B", 1)
```

含义：

```text
A 完成后才开始 B
```

create_task：

```python
task1 = asyncio.create_task(worker("A", 2))
task2 = asyncio.create_task(worker("B", 1))

await task1
await task2
```

含义：将协程包装为Task之后，就会受到eventloop的调度。

```text
A 和 B 都提交给事件循环
它们可以并发执行
```

------

## 5.3 fire-and-forget 要小心

有些人会这样写：

```python
asyncio.create_task(worker("A", 2))
```

然后不保存 task 引用。

这在简单脚本里可能看似能跑，但工程上不推荐。官方文档提醒，应保存 task 引用，避免任务在执行中消失；可靠的后台任务通常需要放入集合，并在完成后移除引用。([Python documentation](https://docs.python.org/3/library/asyncio-task.html))

示例：

```python
background_tasks = set()


def run_background(coro):
    task = asyncio.create_task(coro)
    background_tasks.add(task)
    task.add_done_callback(background_tasks.discard)
    return task
```

------

# 6. 常见用法三：TaskGroup 结构化并发

Python 3.11+ 推荐学习 `TaskGroup`。

它的作用是：
**把一组任务放在同一个作用域里管理，退出作用域时自动等待所有任务完成。**

官方文档说明：`TaskGroup` 组合了任务创建 API，并提供一种方便、可靠的方式等待组内所有任务完成；它是异步上下文管理器，退出 `async with` 时会等待组内所有任务。([Python documentation](https://docs.python.org/3/library/asyncio-task.html))

## 6.1 基本用法

```python
import asyncio


async def fetch(name, delay):
    print(f"{name} start")
    await asyncio.sleep(delay)
    print(f"{name} done")
    return name


async def main():
    async with asyncio.TaskGroup() as tg:
        task1 = tg.create_task(fetch("A", 1))
        task2 = tg.create_task(fetch("B", 2))
        task3 = tg.create_task(fetch("C", 3))

    print(task1.result())
    print(task2.result())
    print(task3.result())


asyncio.run(main())
```

------

## 6.2 TaskGroup 和 gather 的区别

| 对比     | gather                                 | TaskGroup                          |
| -------- | -------------------------------------- | ---------------------------------- |
| 用途     | 并发等待多个任务                       | 管理一组有生命周期关系的任务       |
| 结果获取 | 直接返回列表                           | 通过 task.result() 获取            |
| 异常处理 | 默认第一个异常传播，其他任务不一定取消 | 一个任务失败时，会取消组内剩余任务 |
| 推荐场景 | 简单并发聚合                           | 更工程化、更安全的结构化并发       |

官方文档也指出，相比 `gather()`，`TaskGroup` 在嵌套子任务调度时提供更强的安全保证：如果某个任务抛出异常，`TaskGroup` 会取消剩余任务，而 `gather()` 默认不会取消剩余已提交任务。([Python documentation](https://docs.python.org/3/library/asyncio-task.html))

------

# 7. 常见用法四：超时控制

真实工程中，不应该无限等待外部请求。

## 7.1 使用 asyncio.wait_for

```python
import asyncio


async def slow_api():
    await asyncio.sleep(5)
    return "data"


async def main():
    try:
        result = await asyncio.wait_for(slow_api(), timeout=2)
        print(result)
    except TimeoutError:
        print("request timeout")


asyncio.run(main())
```

输出：

```text
request timeout
```

`wait_for` 超时时会取消对应任务并抛出 `TimeoutError`。([Python documentation](https://docs.python.org/3/library/asyncio-task.html))

------

## 7.2 Python 3.11+ 的 asyncio.timeout

```python
import asyncio


async def slow_api():
    await asyncio.sleep(5)
    return "data"


async def main():
    try:
        async with asyncio.timeout(2):
            result = await slow_api()
            print(result)
    except TimeoutError:
        print("timeout")


asyncio.run(main())
```

这更适合包住一段异步逻辑。

------

# 8. 常见用法五：取消任务 cancellation

任务取消是异步编程里很重要的工程能力。

## 8.1 基本取消

```python
import asyncio


async def long_task():
    try:
        print("long task start")
        await asyncio.sleep(10)
        print("long task done")
    except asyncio.CancelledError:
        print("long task cancelled")
        raise


async def main():
    task = asyncio.create_task(long_task())

    await asyncio.sleep(2)
    task.cancel()

    try:
        await task
    except asyncio.CancelledError:
        print("main caught cancellation")


asyncio.run(main())
```

输出：

```text
long task start
long task cancelled
main caught cancellation
```

------

## 8.2 为什么取消后还要 raise？

这段代码里：

```python
except asyncio.CancelledError:
    print("long task cancelled")
    raise
```

`raise` 很重要。

因为取消是任务控制流的一部分。如果你吞掉 `CancelledError`，外部会以为任务正常完成，可能导致 `TaskGroup`、timeout 等结构化并发工具行为异常。官方文档也建议协程用 `try/finally` 做清理，并且一般应在清理完成后继续传播 `CancelledError`。([Python documentation](https://docs.python.org/3/library/asyncio-task.html))

------

## 8.3 推荐写法：用 finally 清理资源

```python
import asyncio


async def use_resource():
    print("open resource")
    try:
        await asyncio.sleep(10)
    finally:
        print("close resource")


async def main():
    task = asyncio.create_task(use_resource())
    await asyncio.sleep(1)
    task.cancel()

    try:
        await task
    except asyncio.CancelledError:
        print("cancelled")


asyncio.run(main())
```

------

# 9. 常见用法六：限制并发数量 Semaphore

异步很容易一下子创建几千个任务，但这不代表应该这么做。

例如：

```python
await asyncio.gather(*[fetch(url) for url in urls])
```

如果 `urls` 有 10000 个，会导致：

```text
连接数耗尽
内存上涨
对方服务限流
数据库连接池打爆
文件描述符不够
```

所以需要并发限制。

## 9.1 Semaphore 示例

```python
import asyncio
import random


sem = asyncio.Semaphore(3)


async def fetch(i):
    async with sem:
        print(f"task {i} start")
        await asyncio.sleep(random.uniform(0.5, 2.0))
        print(f"task {i} done")
        return i


async def main():
    tasks = [fetch(i) for i in range(10)]
    results = await asyncio.gather(*tasks)
    print(results)


asyncio.run(main())
```

这里：

```python
sem = asyncio.Semaphore(3)
```

表示最多同时运行 3 个任务。

------

## 9.2 工程解释

面试时可以说：

> 异步编程虽然能轻量创建大量协程，但实际系统瓶颈往往在连接池、下游服务、带宽、文件描述符和 API 限流上。因此工程中通常用 `Semaphore`、连接池、限流器、超时和重试来控制并发。

------

# 10. 常见用法七：asyncio.Queue 生产者-消费者

`asyncio.Queue` 很适合做异步流水线。

官方文档说明，`asyncio.Queue` 类似标准库的 `queue.Queue`，但专门用于 async/await 代码；它不是线程安全的。队列满时 `await put()` 会等待，队列空时 `await get()` 会等待。([Python documentation](https://docs.python.org/3/library/asyncio-queue.html))

## 10.1 生产者-消费者模型

场景：

```text
生产者负责生成任务
↓
任务进入队列
↓
多个消费者并发处理任务
```

代码：

```python
import asyncio
import random


async def producer(queue: asyncio.Queue):
    for i in range(10):
        item = f"url-{i}"
        await queue.put(item)
        print(f"[producer] put {item}")
        await asyncio.sleep(0.2)

    for _ in range(3):
        await queue.put(None)


async def consumer(name: str, queue: asyncio.Queue):
    while True:
        item = await queue.get()

        try:
            if item is None:
                print(f"[consumer {name}] exit")
                return

            print(f"[consumer {name}] processing {item}")
            await asyncio.sleep(random.uniform(0.5, 1.5))
            print(f"[consumer {name}] done {item}")

        finally:
            queue.task_done()


async def main():
    queue = asyncio.Queue(maxsize=5)

    consumers = [
        asyncio.create_task(consumer("A", queue)),
        asyncio.create_task(consumer("B", queue)),
        asyncio.create_task(consumer("C", queue)),
    ]

    await producer(queue)
    await queue.join()

    await asyncio.gather(*consumers)


asyncio.run(main())
```

------

## 10.2 这个例子体现什么？

它体现了异步系统常见的三个能力：

```text
任务缓冲：Queue
并发处理：多个 consumer
背压控制：maxsize
```

`maxsize=5` 表示队列最多积压 5 个任务。
如果消费者处理太慢，生产者的 `await queue.put(item)` 会暂停。

这就是背压：

> 下游处理不过来时，上游自动放慢速度。

------

# 11. 常见用法八：异步上下文管理器

很多异步资源需要打开和关闭，比如：

```text
HTTP Client
数据库连接
Redis 连接
文件连接
WebSocket
```

同步上下文管理器：

```python
with open("a.txt") as f:
    ...
```

异步上下文管理器：

```python
async with client:
    ...
```

## 11.1 自定义异步上下文管理器

```python
import asyncio


class AsyncResource:
    async def __aenter__(self):
        print("open async resource")
        await asyncio.sleep(1)
        return self

    async def __aexit__(self, exc_type, exc, tb):
        print("close async resource")
        await asyncio.sleep(1)

    async def query(self):
        print("querying...")
        await asyncio.sleep(1)
        return "result"


async def main():
    async with AsyncResource() as resource:
        result = await resource.query()
        print(result)


asyncio.run(main())
```

输出：

```text
open async resource
querying...
result
close async resource
```

------

# 12. 常见用法九：异步迭代器

同步迭代：

```python
for item in items:
    ...
```

异步迭代：

```python
async for item in async_items:
    ...
```

适合场景：

```text
异步读取流式数据
WebSocket 消息
LLM streaming 输出
数据库游标
分页 API
```

## 12.1 自定义异步迭代器

```python
import asyncio


class AsyncCounter:
    def __init__(self, n):
        self.n = n
        self.current = 0

    def __aiter__(self):
        return self

    async def __anext__(self):
        if self.current >= self.n:
            raise StopAsyncIteration

        await asyncio.sleep(1)
        self.current += 1
        return self.current


async def main():
    async for number in AsyncCounter(5):
        print(number)


asyncio.run(main())
```

输出：

```text
1
2
3
4
5
```

------

# 13. 常见用法十：把阻塞函数放到线程里 asyncio.to_thread

异步代码里不能直接调用阻塞函数。

错误示例：

```python
import time


async def bad():
    time.sleep(3)
```

这会阻塞整个事件循环。

如果必须调用阻塞函数，可以用：

```python
await asyncio.to_thread(blocking_func)
```

## 13.1 示例

```python
import asyncio
import time


def blocking_io():
    print("blocking function start")
    time.sleep(3)
    print("blocking function done")
    return "result"


async def ticker():
    for i in range(5):
        print(f"tick {i}")
        await asyncio.sleep(1)


async def main():
    result, _ = await asyncio.gather(
        asyncio.to_thread(blocking_io),
        ticker(),
    )

    print(result)


asyncio.run(main())
```

如果不用 `to_thread`，`time.sleep(3)` 会导致 `ticker()` 不能正常每秒输出。

------

# 14. 综合实例一：模拟并发 API 调用

这个例子模拟 AI Agent 同时调用多个工具：

```text
搜索工具
数据库工具
论文检索工具
LLM 工具
```

## 14.1 代码

```python
import asyncio
import random
import time


async def search_web(query: str):
    await asyncio.sleep(random.uniform(1, 3))
    return f"web results for {query}"


async def search_vector_db(query: str):
    await asyncio.sleep(random.uniform(0.5, 2))
    return f"vector db results for {query}"


async def search_paper_db(query: str):
    await asyncio.sleep(random.uniform(2, 4))
    return f"paper db results for {query}"


async def call_llm(context: dict):
    await asyncio.sleep(random.uniform(1, 2))
    return f"final answer based on {list(context.keys())}"


async def research_agent(query: str):
    start = time.perf_counter()

    web_task = asyncio.create_task(search_web(query))
    vector_task = asyncio.create_task(search_vector_db(query))
    paper_task = asyncio.create_task(search_paper_db(query))

    web_result, vector_result, paper_result = await asyncio.gather(
        web_task,
        vector_task,
        paper_task,
    )

    context = {
        "web": web_result,
        "vector": vector_result,
        "paper": paper_result,
    }

    answer = await call_llm(context)

    print(f"total time: {time.perf_counter() - start:.2f}s")
    return answer


async def main():
    answer = await research_agent("python asyncio")
    print(answer)


asyncio.run(main())
```

## 14.2 体现的核心思想

这个 Agent 不应该这样做：

```text
先等搜索
再等向量库
再等论文库
最后等 LLM
```

而应该：

```text
搜索、向量库、论文库并发执行
↓
聚合结果
↓
调用 LLM
```

这就是异步编程在 Agent / RAG 系统中的典型价值。

------

# 15. 综合实例二：带超时、重试、限流的异步请求器

真实工程中，一个请求器通常需要：

```text
并发控制
超时控制
失败重试
异常兜底
结果聚合
```

下面用 `asyncio.sleep` 模拟网络请求。

```python
import asyncio
import random


class AsyncFetcher:
    def __init__(self, concurrency: int = 5, timeout: float = 2.0, retries: int = 2):
        self.sem = asyncio.Semaphore(concurrency)
        self.timeout = timeout
        self.retries = retries

    async def fake_http_get(self, url: str):
        delay = random.uniform(0.5, 3.0)
        await asyncio.sleep(delay)

        if random.random() < 0.3:
            raise RuntimeError(f"request failed: {url}")

        return {
            "url": url,
            "delay": round(delay, 2),
            "data": f"response from {url}",
        }

    async def fetch_one(self, url: str):
        async with self.sem:
            for attempt in range(1, self.retries + 2):
                try:
                    async with asyncio.timeout(self.timeout):
                        result = await self.fake_http_get(url)
                        return {
                            "ok": True,
                            "result": result,
                            "attempt": attempt,
                        }

                except TimeoutError:
                    error = f"timeout after {self.timeout}s"

                except Exception as e:
                    error = str(e)

                if attempt <= self.retries:
                    await asyncio.sleep(0.2 * attempt)
                else:
                    return {
                        "ok": False,
                        "url": url,
                        "error": error,
                        "attempt": attempt,
                    }

    async def fetch_all(self, urls: list[str]):
        tasks = [self.fetch_one(url) for url in urls]
        return await asyncio.gather(*tasks)


async def main():
    urls = [f"https://example.com/{i}" for i in range(20)]

    fetcher = AsyncFetcher(
        concurrency=5,
        timeout=2.0,
        retries=2,
    )

    results = await fetcher.fetch_all(urls)

    success = [r for r in results if r["ok"]]
    failed = [r for r in results if not r["ok"]]

    print(f"success: {len(success)}")
    print(f"failed: {len(failed)}")

    for item in failed:
        print(item)


asyncio.run(main())
```

这个例子已经接近真实工程写法。

包含：

```text
asyncio.Semaphore：限制并发
asyncio.timeout：控制超时
try/except：处理异常
重试逻辑：提高稳定性
asyncio.gather：聚合结果
```

------

# 16. 综合实例三：异步任务流水线

场景：

```text
下载网页
↓
解析内容
↓
保存结果
```

我们用队列搭建三段流水线。

```python
import asyncio
import random


async def downloader(url_queue: asyncio.Queue, html_queue: asyncio.Queue):
    while True:
        url = await url_queue.get()

        try:
            if url is None:
                await html_queue.put(None)
                return

            print(f"[download] {url}")
            await asyncio.sleep(random.uniform(0.5, 1.5))

            html = f"<html>{url}</html>"
            await html_queue.put((url, html))

        finally:
            url_queue.task_done()


async def parser(html_queue: asyncio.Queue, data_queue: asyncio.Queue):
    while True:
        item = await html_queue.get()

        try:
            if item is None:
                await data_queue.put(None)
                return

            url, html = item
            print(f"[parse] {url}")
            await asyncio.sleep(random.uniform(0.2, 0.8))

            data = {
                "url": url,
                "title": f"title of {url}",
                "length": len(html),
            }
            await data_queue.put(data)

        finally:
            html_queue.task_done()


async def saver(data_queue: asyncio.Queue):
    results = []

    while True:
        data = await data_queue.get()

        try:
            if data is None:
                return results

            print(f"[save] {data['url']}")
            await asyncio.sleep(0.2)
            results.append(data)

        finally:
            data_queue.task_done()


async def main():
    url_queue = asyncio.Queue(maxsize=5)
    html_queue = asyncio.Queue(maxsize=5)
    data_queue = asyncio.Queue(maxsize=5)

    urls = [f"https://example.com/page-{i}" for i in range(10)]

    for url in urls:
        await url_queue.put(url)

    await url_queue.put(None)

    downloader_task = asyncio.create_task(downloader(url_queue, html_queue))
    parser_task = asyncio.create_task(parser(html_queue, data_queue))
    saver_task = asyncio.create_task(saver(data_queue))

    await url_queue.join()
    await html_queue.join()
    await data_queue.join()

    await downloader_task
    await parser_task
    results = await saver_task

    print("final results:")
    for item in results:
        print(item)


asyncio.run(main())
```

这个例子体现：

```text
Queue 负责解耦模块
maxsize 负责背压
多个阶段可以并发推进
```

真实爬虫、数据处理、Agent 工具流水线都可以用类似结构。

------

# 17. 常见错误与坑

## 17.1 错误一：以为 async def 自动并发

错误理解：

```python
async def f():
    ...
```

就自动并发。

正确理解：

```text
async def 只是定义协程
create_task / gather / TaskGroup 才会调度并发
```

------

## 17.2 错误二：在 async 函数里调用阻塞函数

错误：

```python
import time


async def bad():
    time.sleep(3)
```

正确：

```python
async def good():
    await asyncio.sleep(3)
```

如果必须使用阻塞函数：

```python
await asyncio.to_thread(blocking_func)
```

------

## 17.3 错误三：忘记 await

错误：

```python
async def main():
    fetch_data()
```

这只创建协程对象，但是里面没有阻塞的任务，没有意义。应该在里面有waitable对象的时候，使用async。

正确：

```python
async def main():
    await fetch_data()
```

或者：

```python
async def main():
    task = asyncio.create_task(fetch_data())
    await task
```

------

## 17.4 错误四：无限制创建大量任务

错误：

```python
await asyncio.gather(*[fetch(url) for url in urls])
```

如果 `urls` 有 100000 个，风险很大。

正确：

```python
sem = asyncio.Semaphore(100)

async def limited_fetch(url):
    async with sem:
        return await fetch(url)
```

------

## 17.5 错误五：吞掉 CancelledError

错误：

```python
try:
    await something()
except Exception:
    pass
```

`CancelledError` 在较新 Python 中继承自 `BaseException`，通常不会被 `except Exception` 捕获。但如果你显式捕获取消异常后不继续抛出，会破坏取消机制。

推荐：

```python
try:
    await something()
except asyncio.CancelledError:
    # cleanup
    raise
```

------

## 17.6 错误六：在已有事件循环中调用 asyncio.run

错误：

```python
async def inner():
    asyncio.run(other_async_func())
```

正确：

```python
async def inner():
    await other_async_func()
```

------

# 18. 异步和多线程、多进程的区别

| 模型   | 解决问题          | 核心机制                   | 优点                    | 缺点                       | 适合场景                             |
| ------ | ----------------- | -------------------------- | ----------------------- | -------------------------- | ------------------------------------ |
| 同步   | 简单顺序逻辑      | 一个任务执行完再执行下一个 | 简单、好调试            | I/O 等待浪费时间           | 小脚本、低并发                       |
| 多线程 | 阻塞 I/O 并发     | OS 调度多个线程            | 能兼容同步阻塞库        | 线程切换、锁竞争、GIL 限制 | 阻塞 I/O、旧项目                     |
| 多进程 | CPU 并行          | 多个进程利用多核           | 绕开 GIL，适合 CPU 密集 | 进程开销大、通信复杂       | 计算密集任务                         |
| 异步   | 非阻塞 I/O 高并发 | 单线程事件循环 + 协程      | 高并发、低资源消耗      | 要求全链路异步，心智负担高 | 网络请求、Web 服务、Agent、RAG、爬虫 |

一句话总结：

```text
I/O 密集：优先考虑异步或多线程
CPU 密集：优先考虑多进程或专门计算服务
高并发网络服务：优先考虑异步
依赖大量同步库：多线程更现实
```

------

# 19. 面试中怎么讲 Python 异步编程？

你可以这样回答：

> Python 异步编程主要用于 I/O 密集场景。它的核心是事件循环、协程和 `await`。`async def` 定义协程函数，调用后不会立即执行，而是返回 coroutine 对象。协程在遇到 `await` 时会主动挂起，把控制权交还给事件循环，事件循环继续调度其他就绪任务。等 I/O 完成后，再恢复原来的协程继续执行。
>
> 它的优势是可以用较少线程处理大量并发 I/O，比如 Web 服务、爬虫、数据库访问、LLM API 调用、Agent 工具调用等。它的限制是不适合 CPU 密集任务，也不能在 async 函数里直接调用阻塞函数，否则会卡住事件循环。工程中还要注意超时、取消、异常处理、连接池和并发限制。

------

# 20. 学习路线建议

按照下面顺序练习最稳：

```text
第一步：理解 async / await / coroutine
↓
第二步：跑同步 vs 异步耗时对比 Demo
↓
第三步：掌握 gather 和 create_task
↓
第四步：学习 timeout、cancel、Semaphore
↓
第五步：学习 Queue 生产者消费者
↓
第六步：学习 TaskGroup
↓
第七步：写一个真实小项目：异步爬虫 / Agent 工具并发调用 / 异步 RAG 检索
```

------

# 21. 最小练习任务

你可以按这个顺序做 5 个练习。

## 练习 1：同步 vs 异步耗时对比

写 3 个任务，分别等待 1、2、3 秒。

要求：

```text
同步版本耗时约 6 秒
异步 gather 版本耗时约 3 秒
```

------

## 练习 2：顺序 await vs gather

比较：

```python
await task1()
await task2()
await task3()
```

和：

```python
await asyncio.gather(task1(), task2(), task3())
```

看耗时差异。

------

## 练习 3：并发限制

创建 20 个任务，每个任务等待 1 秒。

要求：

```text
最多同时运行 5 个
```

使用：

```python
asyncio.Semaphore(5)
```

------

## 练习 4：超时和重试

模拟一个随机耗时的 API：

```python
await asyncio.sleep(random.uniform(0.5, 3.0))
```

要求：

```text
超时时间 1 秒
失败后最多重试 2 次
```

------

## 练习 5：生产者-消费者

用 `asyncio.Queue` 实现：

```text
1 个 producer
3 个 consumer
队列 maxsize = 5
```

观察生产速度和消费速度不一致时，队列如何起到缓冲和背压作用。

------

# 22. 一份完整复习清单

学完 Python 异步编程，你至少应该能回答这些问题：

```text
1. async def 调用后会立即执行吗？
2. await 的本质是什么？
3. asyncio.run 做了什么？
4. create_task 和 gather 有什么区别？
5. gather 返回结果顺序是完成顺序还是传入顺序？
6. TaskGroup 比 gather 安全在哪里？
7. time.sleep 和 asyncio.sleep 有什么区别？
8. 为什么 async 函数里不能调用 requests.get？
9. 如何限制异步并发数？
10. 如何处理超时？
11. 如何取消任务？
12. 为什么 asyncio 不适合 CPU 密集任务？
13. Queue 在异步系统中有什么用？
14. 异步、多线程、多进程怎么选？
```

------

# 23. 最终记忆版

把 Python 异步编程记成这张图：

```text
async def
定义协程函数
↓
coroutine object
协程对象
↓
await / create_task / gather / TaskGroup
提交或等待任务
↓
event loop
事件循环调度
↓
遇到 await I/O
当前协程挂起
↓
运行其他协程
↓
I/O 完成
恢复原协程
↓
提高 I/O 并发吞吐
```

最核心的一句话：

> Python 异步编程的本质，是通过协程在 I/O 等待时主动让出控制权，让事件循环在单线程内调度多个任务，从而把等待时间重叠起来，提高 I/O 密集程序的并发吞吐。
