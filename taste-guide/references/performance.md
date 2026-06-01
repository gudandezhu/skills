# 性能工程

### 4.1 自定义内存管理胜过 GC 依赖——热路径不分配

当性能是核心诉求时，大师级项目在关键热路径上夺回内存控制权——预分配、对象池、自定义分配器、零拷贝——用对数据访问模式的深刻理解替代通用内存管理器的无知。

**Redis：自研全套内存管理**

zmalloc 在 malloc 之上包装一层，用 `malloc_size()` 或头部长度字段追踪实际分配量。sds 的 5 级头部（sdshdr5/8/16/32/64）精确匹配字符串长度，避免过度分配。渐进式 rehash 不一次性重新哈希整个字典，而是分摊到每次操作中。

**fzf：Slab 分配器 + 按核心分配**

预分配 100K int16 + 2K int32 的固定缓冲区，每次搜索从 Slab 切片使用，用完不释放。每个 worker 一个 Slab，无锁竞争。ChunkList 零拷贝——Snapshot 只复制 Chunk 指针，不复制数据。Item 56 字节精确对齐——大师级项目对内存布局有精确认知。

**Lua：API 层面内建自定义分配**

所有内存操作通过用户提供的 `lua_Alloc` 函数完成，不直接调用 malloc。一个函数签名统一三种操作：`nsize==0` 释放、`ptr==NULL` 分配、否则重分配。`osize` 参数让分配器知道旧大小，精确追踪内存使用。嵌入式场景（游戏引擎、Nginx 模块）可以传入自己的分配器。

**nginx：内存池**

每个请求分配一个内存池，请求结束时一次性释放整个池，不需要逐个 free。消除了内存泄漏的可能——池的生命周期就是请求的生命周期。

**tokio：Task Header 的平台特化对齐**

Task Header 按 CPU 架构精细对齐：x86_64/aarch64 128B，arm 32B，s390x 256B。注释引用 Intel 优化手册。大师级项目不只做对齐，而是根据目标平台做差异化对齐。

**核心判断**：热路径不分配。如果一段代码每秒执行百万次，它不应该包含任何 `malloc`/`new`。分配器应该是可插拔的——即使不提供自定义分配器，API 也应该留出这个能力。正确选择数据结构比优化分配器更有效。

---

### 4.2 Tagged Pointer——一个机器字编码类型和值

动态语言运行时需要在单个机器字中同时编码"类型信息"和"值信息"。利用指针的对齐废位或浮点数的 NaN 废位来编码类型，使得类型判断缩减为单条位运算指令。

**LuaJIT：NaN-tagging**

利用 IEEE 754 double 的 NaN 空间（约 52 位）编码类型标签。所有 8 种 Lua 类型 + 指针都能打包到 8 字节 TValue 中。类型检查通过 `itype(o) <= LJ_TISNUM` 编译为单条 cmp 指令。

**Ruby：VALUE Tagged Pointer**

用低 2 位区分 5 种类型：`0x1` Fixnum、`0x2` Flonum、`0x4` 特殊常量（nil/true/false）、`0xc` 静态符号。堆对象指针因对齐保证低 2 位为零。

**Emacs：3-bit Tagged Pointer**

Lisp_Object 用最低 3 位作为类型标签，支持 8 种立即类型。`XINT(x)` 和 `XPNTR(x)` 的位操作极其高频。

**tokio：AtomicUsize 编码 6 种状态**

RUNNING/COMPLETE/NOTIFIED/JOIN_INTEREST/JOIN_WAKER/CANCELLED 六种状态 + 引用计数编码在一个 AtomicUsize 中。在性能关键路径上，用位运算把多个状态压缩到一个机器字是最简洁的优化。

**反例——CPython：不用 tagged pointer**

CPython 选择了统一 PyObject 头部的方案——一切对象（包括小整数）都是堆分配。代价是小整数运算也需要间接寻址，但优势是对象模型完全统一。两种方案都能达到高品味，关键是选择与项目哲学一致的方向。

**核心判断**：当性能关键路径上的类型判断频率极高时（如动态语言的解释器主循环），tagged pointer 将类型检查从"读内存+比较"优化为"位运算+比较"。CPython 证明不用 tagged pointer 也能做好——统一性和简单性有时比极致性能更重要。
