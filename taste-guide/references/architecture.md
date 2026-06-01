# 架构哲学

### 1.1 快路优先——先让 90% 的场景走直线

大师级项目不会用一套通用逻辑处理所有情况。它们首先识别最常见、最简单的场景，为其开辟直达路径；同时对复杂场景保留完整处理能力。这不是 if-else 打补丁，而是架构内建的分层。

**Redis：命令分派的内联快路**

`processCommand` 对 GET/SET/DEL 等最高频命令直接内联处理，不走通用命令表查找。当内存不足时，从 jemalloc 的精确分配降级到粗粒度分配。AOF 同步策略从 always → everysec → no 逐级降级——每一级都是正常流程，不是异常处理。

**fzf：四层快路嵌套**

1. ASCII 快路：Chars 类型用 `[]byte` 存纯 ASCII（1 字节/字符），只在遇到 Unicode 时展开为 `[]rune`
2. 算法降级：FuzzyMatchV2 是 O(nm) 最优算法，当 N*M 超过 slab 容量时自动降级到 O(n) 的 V1 贪心算法
3. 直接快路：当 Pattern 只有一个模糊项时，绕过整个 MatchItem/extendedMatch 层
4. 排序降级：radix sort 小数组（<128）自动退回标准库 sort.Sort

**ripgrep：编译期快路**

ripgrep 的 LowArgs/HiArgs 两阶段解析——help/version 在 LowArgs 阶段短路返回，不读配置文件、不访问文件系统。PatternMatcher 用枚举而非 trait object，编译期确定 regex 引擎类型，单态化消除虚函数调用。

**Go：快慢路径分离是运行时的基本范式**

Mutex.Lock 内联原子快路径（一次 CAS），失败才调 doSlow 持锁。Once.Do 先 atomic load 快路径，失败才 mutex 慢路径。itab 查找先无锁全局表，失败才持锁创建。Go 标准库里几乎每个并发原语都做了快慢分离。

**核心判断**：热路径必须无锁/无分支/可内联。慢路径可以复杂，但必须分离。两者的分界点不是拍脑袋——fzf 用 slab 容量，ripgrep 用阶段切分，Go 用 CAS 成功与否。

---

### 1.2 投机优化与优雅回退——先假设最好的情况

高性能系统的设计不是选择"最优路径"，而是"先假设最优路径，运行时验证，失败则回退到安全路径"。回退机制是一等公民，不是补丁。

**V8 TurboFan：投机编译 + 去优化**

TurboFan 假设"对象类型不会变"，然后插入检查点验证。Deoptimizer 负责将执行状态从优化代码无缝回退到解释器。内联缓存（IC）也是同样模式：MONOMORPHIC → POLYMORPHIC → MEGAMORPHIC 是一个渐退过程——先假设只有一种类型，遇到更多类型就降级。去优化不是失败，而是系统设计的一部分。Deoptimizer 的存在使得 TurboFan 可以放心做激进优化。

**PostgreSQL：优化器竞标 + 执行器中止**

优化器穷举所有可能路径（顺序扫描、索引扫描、Bitmap 扫描），用代价模型选最优。但执行器可以在运行时中止（如 Index Scan 发现选择率估计错误），切换到其他路径。更广泛地，PostgreSQL 的进程隔离本身就是一种"回退"——一个 backend 崩溃不影响其他连接。

**Varnish：Grace 模式**

Grace 模式允许在缓存对象过期后继续提供旧内容，同时后台异步刷新。过期时间 = t_origin + ttl + grace。后端挂了？继续提供旧内容。这不是独立的故障恢复机制，而是 TTL 语义的自然延伸。

**LuaJIT：选择性编译**

trace-based JIT + penalty/blacklist 机制——只编译值得编译的热代码。不是试图编译一切，而是只编译运行时证明值得的路径。

**核心判断**：设计检查点而非假设。回退成本应远低于优化收益。V8 的去优化昂贵但优化收益巨大；Varnish 的 Grace 几乎零成本。渐进降级优于全有全无。

---

### 1.3 控制流数据化——把调用栈变成可操作的结构

当递归调用或回调链的深度不可预测时，将控制流信息从调用栈中提取出来，编码为显式的数据结构。数据化后的控制流可以被检查、暂停、恢复、丢弃、重新调度。

**React Fiber：组件树遍历的数据化**

React 将递归的组件树遍历转化为 Fiber 链表的迭代遍历。每个 Fiber 节点是一帧调用栈的数据化：`return` 对应 return address，`child` 对应函数调用，`sibling` 对应同层级。这使得渲染可以在任意节点中断、恢复、丢弃——解决了"长渲染阻塞主线程"的根本问题。

**jq CPS 虚拟机：管道执行的 continuation 化**

jq 将管道操作编译为 CPS 字节码。每个操作不是"调用下一个函数"，而是"把 continuation 传给下一条指令"。`fork/backtrack` 机制让 jq 自然地处理"生成器"语义——一个值可以产生多个结果，每个结果有自己的 continuation。

**Express next()：中间件链的函数参数化**

`next` 本身就是数据——可以保存、延迟调用、跳过。控制流编码为一个函数引用，比嵌套的 block 回调更轻量。

**Varnish：HTTP 处理的状态机化**

`recv → hash → lookup → hit/miss → deliver → done`。状态转移不再是嵌套的 if-else，而是可审查、可覆盖的数据。VCL DSL 编译成 C 代码，让状态转移的每条边都是明确的。

**核心判断**：调用栈是隐式的、不可中断的；数据结构是显式的、可操作的。当系统有"可中断"或"可调度"需求时，数据化是管理复杂度的唯一出路。实现路径从轻到重：函数引用（Express）→ 链表结构（React Fiber）→ 字节码解释器（jq VM）。

---

### 1.4 字节码虚拟机——DSL 的最佳底层架构

当项目需要一个 DSL 或查询语言时，不约而同地选择了"编译到字节码 + 虚拟机执行"。这比遍历解析树快（编译期优化），比原生编译简单（可移植、可调试），且支持高级控制流。

**SQLite VDBE：SQL 的 CPU**

20 万行 C 代码中最核心的文件是 `vdbe.c`（9381 行），巨型 switch 语句实现 180+ 条指令。拥有自己的寄存器（aMem）、程序计数器（pc）、游标（apCsr）。`OP_Goto`、`OP_Integer`、`OP_Add`、`OP_ResultRow`——像真正的 CPU。pager.c 用 13 条数学不变量精确描述事务行为规范。

**jq CPS 虚拟机：函数式管道的引擎**

Parser/Compiler/VM 三层分离，清晰如教科书。`ON_BACKTRACK(op)` 宏为每条指令提供双态（正常/回溯）。`EACH` 指令 + fork/backtrack 实现生成器模式。`TAIL_CALL_JQ` 尾调用优化防止递归栈溢出。错误即值（JV_KIND_INVALID）在管道中流动——不是异常，是 VM 状态转换。

**Ruby YARV：声明式指令 DSL**

`insns.def` 文件声明式定义所有虚拟机指令，多个工具从中生成 C 代码、文档、反汇编器。一条指令定义，到处生成。

**核心判断**：一个 `for(;;) switch(opcode)` 循环就是最高效的字节码解释器。不需要框架，不需要代码生成工具。指令集设计要为优化留空间——jq 的 `ON_BACKTRACK`、SQLite 的 `testcase()` 宏，都在架构层面内建了优化能力。
