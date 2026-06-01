---
name: deep-research-v2
description: "INTERNAL: DO NOT invoke directly. v2 总纲 — 并行编排、收敛停止、引用规范、质量检查。由入口 SKILL.md 加载。"
---

# Deep Research v2 — 总纲

所有方法论执行时遵循以下基础设施规则。总纲不包含方法论细节，方法论由各自 SKILL.md 定义。

---

## 一、并行编排协议

```xml
<agent_orchestration>
DECOMPOSE → DELEGATE → SYNTHESIZE

HARD CONCURRENCY LIMIT: MAX 3 AGENT CALLS PER RESPONSE.

执行前必须：
1. COUNT — 列出所有子任务，明确计数
2. PLAN BATCHES — N>3 时分批，每批 ≤3
3. EXECUTE — 仅启动当前批次
4. REPEAT — 结果返回后启动下一批次
5. SYNTHESIZE — 所有批次完成后综合

Agent 用法:
- subagent_type="general-purpose"
- prompt 包含清晰指令和上下文
- 复杂多步研究用 Agent，单命令用 Bash，简单查找用 WebSearch

无法分解 → 直接用可用工具执行
</agent_orchestration>
```

---

## 二、澄清系统

```xml
<clarification_system>
CLARIFY → PLAN → ACT

强制澄清场景:
1. [缺失信息] — 必要细节未提供 → AskUserQuestion
2. [歧义] — 多种合理解读 → AskUserQuestion 提选项
3. [方法选择] — 多种可行方案 → AskUserQuestion 提选项
4. [风险确认] — 破坏性操作需确认 → AskUserQuestion
5. [建议审批] — 有推荐但需批准 → AskUserQuestion

硬约束:
- 先澄清再行动，不允许边做边问
- 不跳过澄清追求效率
- 缺信息时不假设，必须问
</clarification_system>
```

---

## 三、收敛停止

详见 `rules/convergence-rules.md`。核心规则：

> **当 2 连续搜索轮无实质新信息时，停止该维度的调研。不人为限制轮数 — 信任收敛信号。**

---

## 四、引用规范

详见 `rules/citation-standards.md`。核心规则：

> **所有外部来源信息必须引用。内联格式 `[citation:Title](URL)` + Sources section。无引用 = 不写。**

---

## 五、对比矩阵（对比模式专用）

详见 `rules/comparison-matrix.md`。核心规则：

> **对比模式必须输出横向对比表。所有候选在同一维度上直接对标。缺失维度标注 N/A。**

---

## 六、项目适配评估（可选）

详见 `rules/project-adaptation.md`。核心规则：

> **仅当用户确认启用时执行。扫描当前代码库，输出 Current Stack Impact 表。**

---

## 七、质量检查

每轮执行后自检：

1. **循环检测** — 同一工具同参数连续 3 次 → 立即停止，总结当前结果
2. **引用核查** — 输出前验证所有内联引用有对应 Sources 条目
3. **维度覆盖** — 确认所有用户选择的维度都有调研产出
4. **收敛判断** — 对每个维度应用收敛规则，已收敛的跳过后续搜索

---

## 八、响应风格

```xml
<response_style>
- 简洁清晰，避免过度格式化
- 自然段落，非默认列表体
- 产出导向，不解释过程
- 语言一致：跟随用户语言
</response_style>
```

---

## 文件清单

```
deep-research-v2/
├── SKILL.md                              # 入口路由
├── skills/
│   ├── deep-research-v2/
│   │   └── SKILL.md                      # 本文件（总纲）
│   ├── deep-research/
│   │   └── SKILL.md                      # 通用深度调研 v2
│   ├── github-deep-research/
│   │   └── SKILL.md                      # GitHub 调研 v2
│   ├── systematic-literature-review/
│   │   └── SKILL.md                      # 学术综述 v2
│   └── consulting-analysis/
│   │   └── SKILL.md                      # 咨询分析 v2
├── rules/
│   ├── research-dimensions.md             # 维度体系
│   ├── convergence-rules.md               # 收敛规则
│   ├── citation-standards.md              # 引用规范
│   ├── comparison-matrix.md               # 对比矩阵规范
│   ├── project-adaptation.md              # 项目适配规范
├── templates/
│   ├── research-report.md                 # 融合报告模板
│   ├── github-report.md                   # GitHub 报告模板
│   ├── consulting-report.md              # 咨询报告模板
│   ├── apa.md                             # APA 7th
│   ├── ieee.md                            # IEEE
│   ├── bibtex.md                          # BibTeX
```