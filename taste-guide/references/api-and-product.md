# API 与产品

### 3.1 合理默认值大于可配置性——零配置就是最好的配置

大师级项目遵循同一个信条：零配置即可获得 90% 的最佳体验。花大量心思选择默认值，让大多数用户根本不需要看文档。配置是"解锁"而不是"必须"。

**ripgrep：三级解锁的教科书**

- `rg foo` — 自动尊重 .gitignore、跳过隐藏文件、跳过二进制文件
- `-u` — 忽略 .gitignore
- `-uu` — 加上搜索隐藏文件
- `-uuu` — 加上搜索二进制文件

每一级都是用户可能需要的精确粒度。配置文件是最简单的"每行一个参数"，不是 TOML/YAML。

**fzf：管道公民的零配置**

从 stdin 读，向 stdout 写，零参数即可工作。`--filter` 模式让非交互过滤嵌入脚本。自动检测终端类型，适配 TUI/管道两种模式。只用 7 个依赖（go.mod）。

**Redis：MANIFESTO 中的默认值哲学**

单线程不是限制而是选择——消除了锁的复杂性。`redis.conf` 2494 行既是配置也是手册，每个选项都有详细注释和推荐值。

**Lua：API 的渐进式复杂度**

`lua_call(L, n, r)` 隐藏 continuation，简单场景零负担。`lua_callk(L, n, r, ctx, k)` 需要时显式提供。`luaL_openselectedlibs` 用位掩码选择加载哪些标准库。onelua.c 让单文件编译成为默认方式。

**核心判断**：默认值是设计决策，不是随意选择。配置是解锁而非必须——把 90% 用户需要的设为默认，剩下的通过"解锁"暴露。配置格式越简单越好——ripgrep 的"每行一个参数"、Lua 的宏配置、Redis 的注释式配置，都不是 YAML/TOML。

---

### 3.2 API 诚实主义——推荐竞品、标注局限

大师级项目在自己的文档中大方讨论自身的局限、推荐竞品、标注不推荐使用的 API。这种诚实不是谦虚，而是对用户最大利益的尊重。

**Guava：在 Javadoc 中推荐竞品**

CacheBuilder Javadoc 开头就是 "Prefer Caffeine over Guava's caching API"。Optional 标注 "we do gently recommend that you prefer the new, standard Java class"。FluentIterable 自称 "A discouraged (but not deprecated) precursor to Java's Stream"。"discouraged but not deprecated" 六个字精确描述被标准库超越后的态度。

**ripgrep：README 专设"为什么不用"章节**

"Why shouldn't I use ripgrep?" 章节，诚实列出 ripgrep 不适合的场景。推荐用 "good old grep" 处理需要可移植性的场景。注释解释为什么不在所有平台都用 jemalloc（编译时间、非通用需求）。

**SQLite：用祝福替代法律声明**

每个源文件头部是祝福语而非版权声明："May you do good and not evil"。不接受 PR 以保护公共领域纯洁性——公开解释原因而非简单关闭。公开分享 `etilqs_` 临时文件前缀被用户电话投诉的经历。

**核心判断**：文档中讨论局限性是加分项。推荐更好的替代方案不是自我否定，是对用户负责。API 废弃要分级——Guava 的 @Beta > @Deprecated > "discouraged" 三级标注比简单删除优雅得多。

---

### 3.3 渐进式复杂度——让用户先跑起来

最好的 API 设计是"零门槛入门，无限深度"。初学者不需要理解高级概念就能用，专家需要时能找到精确控制。

**Lua：从 call 到 callk**

`lua_call` 隐藏 continuation 参数（传 NULL），简单场景零负担。需要协程时才用 `lua_callk` 提供显式 continuation。`luaL_openlibs` 加载全部标准库，`luaL_openselectedlibs` 用位掩码选择加载哪些。

**Caffeine：研究驱动的渐进配置**

Caffeine 基于 3 篇 ACM 论文（TinyLFU、Window TinyLFU、Hill Climbing）设计。基础用户只需 `Caffeine.newBuilder().build()`，高级用户可以调整 window/tinyLFU 比例、TimerWheel 精度、过期策略。JavaPoet 为每种配置组合生成专用类，配置编码为类名（"SSMSAW"）——编译时代码生成消除运行时分支。

**Typst：纯函数约束作为渐进的基石**

所有函数必须是纯函数——这是架构约束，不是优化。正因为有了这个约束，comemo 增量计算才能工作。初学者不需要知道 comemo，只需要知道"函数是纯的"就能写出正确的代码。

**核心判断**：渐进式的本质是降低决策成本——让用户先跑起来，再逐步深化。这不是技术特性，而是产品哲学。
