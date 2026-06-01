---
name: deep-research
description: "INTERNAL: DO NOT invoke directly. 通用深度调研 v2 — 维度驱动 + 收敛停止 + 对比矩阵 + 项目适配。由入口 SKILL.md 加载。"
---

# Deep Research v2 — 通用深度调研

融合 DeerFlow 4阶段方法论 + Deep-Research 维度精度 + 对比矩阵 + 项目适配。

<HARD-GATE>
不写代码，不执行实现操作。本skill仅产出调研报告。
</HARD-GATE>

## 两种模式

| 模式 | 触发条件 | 核心差异 |
|---|---|---|
| **单主题深挖** | 默认 | 4阶段 × 维度驱动 × 收敛停止 |
| **对比模式** | `--compare` 或澄清确认 | 同上 + 对比矩阵 + 项目适配（可选） |

模式在入口 Step 3 已确认，此处直接执行。

---

## Phase 1: Broad Exploration（广度探索）

**目标**: 映射主题全景，识别关键维度。

1. **Initial Survey** — WebSearch 主主题关键词
2. **Identify Dimensions** — 从搜索结果中识别与用户选定维度对应的子主题
3. **Map Perspectives** — 标记不同观点、利益方、矛盾点

<HARD-RULE>
维度来源 = 用户在入口确认的维度集（参考 `rules/research-dimensions.md`）。
不可自造维度，不可遗漏用户选定的维度。
</HARD-RULE>

---

## Phase 2: Deep Dive（深度挖掘）

**目标**: 对每个选定维度深度调研。

对每个维度:

1. **Official Sources** — WebSearch/Fetch 官方文档、README
2. **Community Sources** — WebSearch 对比、基准、社区评价
3. **Cross-reference** — 交叉验证声明，标记矛盾
4. **Record** — 记录发现 + 来源 URL

<HARD-RULE>
**收敛停止**: 参考 `rules/convergence-rules.md`。某维度 2 连续轮无新信息 → 停止该维度搜索。
**引用规范**: 参考 `rules/citation-standards.md`。每条外部来源声明必须 `[citation:Title](URL)`。
</HARD-RULE>

对比模式特殊要求:

- 每个候选独立调研后再对比
- 所有候选在同一维度上评估
- 维度数据缺失标注 N/A

---

## Phase 3: Diversity & Validation（多样化验证）

确保信息类型多样性:

| 类型 | 目的 | 搜索示例 |
|---|---|---|
| Facts & Data | 具体证据 | "statistics", "data", "market size" |
| Examples & Cases | 实际应用 | "case study", "implementation" |
| Expert Opinions | 权威视角 | "expert analysis", "interview" |
| Trends & Predictions | 未来方向 | "trends 2026", "forecast" |
| Comparisons | 对比替代 | "vs", "alternatives" |
| Challenges | 平衡视角 | "challenges", "limitations" |

<HARD-RULE>
本阶段对已收敛维度跳过。只对 Phase 2 中信息不足的维度追加验证搜索。
</HARD-RULE>

---

## Phase 4: Synthesis Check（综合检查）

输出前自检:

- [ ] 3-5 个不同角度已搜索?
- [ ] 最重要来源已全文阅读?
- [ ] 有具体数据、案例、专家观点?
- [ ] 正面和反面都已探索?
- [ ] 信息来自权威来源、时效性足够?
- [ ] 收敛规则已正确应用?

**任一 NO → 继续搜索。全部 YES → 进入输出。**

---

## Phase 5: Output Report

### 单主题深挖

1. 读取 `templates/research-report.md` 获取报告结构
2. 写报告到 `docs/research/<slug>.md`（kebab-case 主题名）
3. Overview section 必含一行结论 — 读者不往下读也能获得答案
4. 所有声明引用来源

### 对比模式

1. 同上 + 读取 `rules/comparison-matrix.md`
2. 报告含横向对比矩阵表
3. 矩阵后有 What→Why→So What 分析段（≥200字）
4. 输出推荐 + 置信度

### 项目适配（如启用）

1. 参考 `rules/project-adaptation.md` 执行代码库扫描
2. 报告含 "Project Adaptation Assessment" section
3. Current Stack Impact 表

<HARD-RULE>
不自动 commit。报告呈现给用户审阅后再决定。
</HARD-RULE>

---

## 常见错误

| 错误 | 纠正 |
|---|---|
| 只搜1-2次就停 | 多源交叉验证 |
| 只用搜索片段 | Fetch 重要来源全文 |
| 只搜一个侧面 | 多维度覆盖 |
| 忽略反面观点 | 主动搜 challenges/limitations |
| 写营销文案而非分析 | 每个优势标注代价 |
| 对比在不同维度上 | 统一维度，缺失标 N/A |
| 报告脱离用户语境 | 锚定用户核心问题 |