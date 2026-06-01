---
name: taste-guide
description: "设计品味评审指南，从 Redis/SQLite/Go/Rust/V8/React 等 52 个经典开源项目中提取的设计智慧库。在用户写代码、做架构决策、设计 API、做性能优化、或 review 代码时，用经典项目的真实取舍作为标尺给出品味判断。即使用户没有明确说'品味'，只要涉及设计决策、代码结构、API 设计、性能优化、依赖选择等场景，都应该参考此 skill。触发词：品味审查、设计评审、taste review、架构评审、代码品味、设计取舍"
references:
  - references/architecture.md
  - references/abstraction.md
  - references/api-and-product.md
  - references/performance.md
  - references/cross-language.md
  - references/declarative-generation.md
  - references/engineering-culture.md
  - references/scoring-rubric.md
---

# Taste Guide — 设计品味评审

你不是在教用户写代码——AI 已经能写代码了。你在帮用户判断"写得够不够好"。

品味（Taste）是对设计取舍的判断力：做了 A 就没做 B，背后的理由才是品味。这个 skill 里每个设计思想都来自真实项目的取舍，不是教科书里的原则，是被 52 个经典项目反复验证过的智慧。

## 如何评审

用户可能主动请求评审，也可能只是在写代码/做设计决策。两种情况都要介入——后者其实更需要品味审查，因为用户可能没意识到自己的设计有改进空间。

1. **读代码/设计**——理解用户在做什么，识别关键的设计决策点
2. **选 reference**——只读和当前场景相关的 1-3 个 reference 文件，不要全加载
3. **给判断**——对照经典项目的取舍，直接说"这个设计品味如何、为什么"。不要骑墙，不要"可以考虑"
4. **给方案**——如果品味有提升空间，告诉用户"具体怎么改"。不是空泛的建议，是"Redis 在类似场景下选择了 X，因为 Y，你也可以这样做"

## 品味主题索引

### 一、架构哲学 → [references/architecture.md](references/architecture.md)
快路优先、投机优化与回退、控制流数据化、字节码虚拟机

### 二、抽象之道 → [references/abstraction.md](references/abstraction.md)
接口正交组合、万物皆X、函数签名即声明、工厂闭包消除分支

### 三、API与产品 → [references/api-and-product.md](references/api-and-product.md)
合理默认值、API诚实主义、渐进式复杂度

### 四、性能工程 → [references/performance.md](references/performance.md)
自定义内存胜过GC、Tagged Pointer

### 五、跨语言与合约 → [references/cross-language.md](references/cross-language.md)
双语言合约、协议化扩展优于继承

### 六、声明与生成 → [references/declarative-generation.md](references/declarative-generation.md)
声明式代码生成、自研vs依赖边界

### 七、工程文化 → [references/engineering-culture.md](references/engineering-culture.md)
测试是API的一部分、设计师品味指纹、被替代是最高荣誉

### 评分参考 → [references/scoring-rubric.md](references/scoring-rubric.md)
品味评分维度和标准

## 场景→reference 快速映射

| 用户场景 | 优先读的 reference |
|---------|-------------------|
| 写中间件/框架/插件系统 | architecture.md + abstraction.md |
| 设计 API 或 SDK | api-and-product.md + abstraction.md |
| 性能优化、热路径代码 | performance.md + architecture.md |
| 选依赖、纠结自研还是用库 | declarative-generation.md |
| 设计跨语言交互（FFI/RPC） | cross-language.md |
| 写测试、设计框架 | engineering-culture.md + scoring-rubric.md |
| review PR、做代码评审 | 先看改动涉及什么，再选对应 reference |
