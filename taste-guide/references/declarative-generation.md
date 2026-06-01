# 声明与生成

### 6.1 声明一次，自动生成一切——消灭同步负担

让声明者只关心"是什么"，让生成器处理"怎么做"。声明式定义一次，自动生成所有消费方的绑定、代码、文档。消除了"接口定义与实现不同步"的风险。

**Neovim：FUNC_API_SINCE 宏注解**

`FUNC_API_SINCE`/`FUNC_API_DEPRECATED_SINCE` 宏注解自动生成 RPC/Lua/Vimscript 绑定。声明一次，三个消费方自动同步。

**Typst：`#[elem]` 宏**

一次定义自动生成构造/设置/访问/注册。`#[elem]` 宏展开为完整的元素基础设施。

**Ruby YARV：insns.def**

声明式指令定义文件，多个工具从中同时生成 C 解释器代码、指令文档、反汇编器。一条定义，到处生成。

**Truffle：@Specialization 声明式特化**

类型即 guard、`@Cached` 即缓存、`replaces` 即状态转换、`limit` 即内联缓存上限。开发者只需要声明"当输入是这两种类型时做什么"，Graal 编译器自动推导 guard 逻辑、生成特化代码、管理缓存。

**Rust 编译器：rustc_queries! 宏**

声明式定义编译器查询，自动生成缓存、增量编译支持、依赖追踪。当系统复杂到一定规模，"管道式"架构必然让位于"查询式"架构。

**核心判断**：让机器同步比让人同步更可靠。声明式定义的品质取决于 DSL 的表达力与约束力的平衡——Truffle 的 guard 子集故意不支持 `&&`，只开放安全的操作。

---

### 6.2 自研 vs 依赖的精确边界——当外部依赖的复杂度超过问题本身

当外部依赖带来的概念复杂度或二进制体积超过问题本身的复杂度时，自研。这不是"非此处发明"综合征，而是精确的成本收益计算。

**Redis：自研全套基础设施**

自研 ae（事件循环）、sds（字符串）、zmalloc（内存管理）而非用 libevent/libv。理由：libevent 概念复杂度远超 Redis 事件处理的需求。Redis 的事件循环只需要一个 `while(aeStop) { aeProcessEvents }`。

**fzf：手写 HTTP 服务器**

不用 net/http，手写 HTTP 服务器——二进制从 5.7MB 降到 2.8MB。对于 fzf 只需要的极简 HTTP 接口（健康检查 + 端口占位），net/http 的全功能栈是过度设计。

**ripgrep：自研 Flag 系统**

不用 clap，自研 Flag 系统 + lexopt。ripgrep 的命令行参数有独特的层级结构（`-u/-uu/-uuu`），通用 flag 库的抽象反而增加了复杂度。

**Lua：零第三方依赖**

整个 Lua 运行时零外部依赖。`lua_Alloc` 让所有内存操作可插拔。onelua.c 把所有源码 `#include` 到一个文件——开发时模块化，交付时一体化。

**SQLite：amalgamation 模式**

154 个源文件合并为单文件 amalgamation，5% 性能提升（编译器跨文件优化）。公共领域授权——不是 MIT、不是 Apache，是"无条件放弃版权"。

**共同模式**：自研分三个层次——Level 1 数据结构（nginx 内存池/Redis sds/Git slab/ZeroMQ ypipe_t）；Level 2 运行时（nginx 事件模块/Redis ae/Git run-command）；Level 3 抽象层（nginx OS 适配/SQLite VFS/ZeroMQ 12 种传输协议）。大师级项目在三个层次都有自建，但层次越高越需要明确的接口契约。

**核心判断**：当依赖的 API 表面积远大于你实际使用的部分，当依赖引入的概念复杂度超过问题本身，当依赖的二进制体积/编译时间不可接受——就是自研的信号。反之，当依赖恰好匹配你的需求抽象层次（如 Bevy 用 Rust 生态系统），不要重复造轮子。
