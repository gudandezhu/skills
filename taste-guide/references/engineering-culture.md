# 工程文化

### 7.1 框架自带测试工具——测试是 API 的一部分

高品味框架不只帮你写代码，还帮你验证代码。如果用户需要第三方库才能测试你的框架，说明你的抽象泄漏了。

**React：noop renderer 测试 reconciler 算法**

77 个 reconciler 测试全部使用 noop renderer——实现了 `ReactFiberConfig` 的所有接口但什么都不做。reconciler 的正确性（子节点复用、key 匹配、优先级调度）可以在完全不涉及 DOM 的情况下验证。测试速度极快，且不依赖浏览器环境。

**Click：CliRunner 隔离测试环境**

```python
runner = CliRunner()
result = runner.invoke(hello, ["--name", "World"])
assert result.exit_code == 0
assert "Hello, World" in result.output
```

CliRunner 处理了所有 CLI 测试的脏活：隔离 stdout/stderr、捕获 SystemExit、处理输入提示、管理临时文件。

**Rack：Lint 中间件验证协议合规**

`Rack::Lint` 不处理请求，只验证请求和响应是否符合 Rack SPEC。它是 SPEC 的可执行版本——协议以自然语言和代码两种载体同时存在。

**tokio/loom：拦截所有原子操作枚举交错执行**

loom 拦截所有原子操作，枚举所有可能的交错执行顺序，从数学层面验证无锁算法的正确性。不是测试"常见场景"，而是证明"不存在死锁"。

**核心判断**：设计框架时，同步设计测试工具。测试工具应暴露框架的核心抽象——React 测试 reconciler 而非 DOM，Click 测试命令而非 argv 解析。测试工具的 API 应该比被测框架更简单。

---

### 7.2 设计师品味指纹——品味是人的属性

品味是人的属性，不是项目的属性。同一个设计师在不同项目中反复出现相同的设计偏好，这些偏好构成了"品味指纹"。

**antirez 的指纹（Redis + kilo）**

全局单例状态（`struct redisServer server` / `struct editorConfig E`）、goto 错误处理、先问"最简形式"（kilo 1000 行）、自研偏好、减法品味（kilo 刻意不加插件系统，Redis 刻意不加复杂事务）。在 1000 行的 kilo 和 20 万行的 Redis 中，这些偏好完全一致。

**Mike Pall 的指纹（LuaJIT）**

NaN-tagging、DynASM 自举、宏驱动定义、拒绝团队协作。单人项目有更一致的命名风格和更极端的设计决策——因为不需要在命名上妥协。

**Jeremy Ashkenas 的指纹（underscore + backbone）**

单文件架构、最小核心+可组合、源码即文档、不与语言对抗。偏好组合已有工具而非自研底层——与 antirez 形成鲜明对比。

**Rob Pike 的指纹（Go + ivy）**

接口即协议、panic/recover、零依赖、表驱动运算符。小项目是设计师品味指纹的最佳载体——没有团队妥协，没有向后兼容包袱。

**核心判断**：识别你自己的品味指纹。回顾做过的项目，找出反复出现的设计偏好——这些是核心信念。品味指纹是双刃剑——antirez 的全局单例在 Redis/kilo 中是优点，但在需要测试隔离的场景下是缺点。

---

### 7.3 "被替代"是最高的荣誉

最好的设计是那些"自己消灭自己"的——核心思想被标准或竞品吸收。

**underscore → ES5/ES6/ES7**

forEach, map, filter, reduce, find, includes... underscore 的 API 直接被 JavaScript 标准采纳。最好的库设计的是"语言/平台本应该有但没有"的那部分。

**Guava Cache → Caffeine**

Guava Javadoc 直接推荐竞品 Caffeine。Guava Optional 推荐 java.util.Optional。FluentIterable 自称 "discouraged precursor to Java Stream"。

**Backbone → Vue/React**

Events API → Vue 事件系统。Router → Express path-to-regexp。MV* 分离思想被所有现代框架继承。

**Express → Koa**

Express 的中间件模型直接启发 Koa 的 async/await 中间件。TJ Holowaychuk 从 Express 的 `next()` 模式进化到 Koa 的洋葱模型。

**核心判断**：最好的框架是那些核心思想被行业吸收的框架。"被替代"意味着你定义了问题的正确抽象层次，后来者只是用更新的语言特性重新表达了同一个思想。
