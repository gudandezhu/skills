---
name: consulting-analysis
description: "INTERNAL: DO NOT invoke directly. 咨询级研究报告 v2 — 框架驱动 + 维度选择 + 收敛停止 + Data Authenticity。由入口 SKILL.md 加载。"
---

# Consulting Analysis v2

融合 DeerFlow 咨询报告方法论 + 维度选择 + 收敛停止 + 麦肯锡/BCG 咨询语音标准。

## 两阶段工作流

Phase 1 产出分析框架。Phase 2 在数据收集后产出最终报告。中间的数据收集由其他skill执行。

---

## Phase 1: Analysis Framework Generation

### Step 1.1: 理解研究主体

- 解析核心实体（市场/品牌/产品/行业/消费者/金融工具等）
- 识别分析域 → 映射自然分析维度
- 维度受用户在入口确认的设定约束（不可遗漏选定维度）

### Step 1.2: 选择分析框架

从以下工具箱选 2-4 个互补框架:

**战略与环境**: SWOT, PEST/PESTEL, Porter's Five Forces, VRIO

**市场与增长**: STP, BCG Matrix, Ansoff Matrix, TAM-SAM-SOM, Product Life Cycle

**消费者与行为**: Consumer Decision Journey, AARRR, RFM, JTBD

**金融与估值**: DuPont Analysis, DCF, Comparable Company Analysis

**竞争与战略**: Benchmarking, Value Chain, Blue Ocean Strategy

选择原则:
1. 领域优先 — 从分析域选最相关框架
2. 互补非重叠 — 宏观+微观搭配
3. 深度优先于广度 — 2个框架深入 > 6个框架浅述
4. 数据可行 — 选的框架必须能支持数据收集

### Step 1.3: 设计章节骨架

每章包含:

1. **Chapter Title** — 简洁，基于主题
2. **Analysis Objective** — 本章要揭示什么
3. **Analysis Logic** — 引用所选框架的推理链
4. **Core Hypothesis** — 待验证的假设

### Step 1.4: 定义数据需求

每章每条数据需求:

| 字段 | 说明 |
|---|---|
| Data Metric | 具体指标 |
| Data Type | Quantitative/Qualitative/Mixed |
| Suggested Sources | 来源类别 |
| Search Keywords | 搜索查询 |
| Priority | P0(必须) / P1(重要) / P2(补充) |
| Time Range | 数据时间范围 |

<HARD-RULE>
**收敛停止**: 参考 `rules/convergence-rules.md`。
- P0 条目不收敛（必须搜到或标记缺失）
- P1 条目 2 连续轮无新信息 → 收敛
- P2 条目首轮搜索不足 → 可收敛
</HARD-RULE>

### Step 1.5: 可视化与内容规划

每章规划:

- **Chart**: 类型 + 标题 + 数据映射
- **Comparison Table**: 列标题 + 对比维度
- **Argument Structure**: What → Why → So What

### Step 1.6: 输出完整框架

组装为结构化框架文档 → 交付给数据收集 skill。

---

## Phase 1→2 交接

框架生成后交由其他 skill（deep-research 等）执行数据收集:

1. 执行每章的 Search Keywords
2. 收集定量数据 + 定性洞察 + 来源 URL
3. 生成图表（如有可视化 skill）
4. 返回 Data Package

**本 skill 不执行数据收集**，只产出框架（Phase 1）和最终报告（Phase 2）。

---

## Phase 2: Report Generation

### Step 2.1: 接收验证输入

- Analysis Framework — 确认章节骨架+数据需求+可视化计划
- Data Summary — 确认每章数据，交叉验证 P0 需求
- Chart Files — 确认文件路径有效

P0 数据缺失 → 报告中标注。

### Step 2.2: 映射报告结构

```
Abstract → 1. Introduction → 2...N. Body → N+1. Conclusion → N+2. References
```

### Step 2.3: 生成章节图表（如有可视化 skill）

仅当 Chart Files 未提供但有可视化 skill 可用时执行。

<HARD-RULE>
**Data Authenticity**: 仅使用 Data Summary 提供的数字。不编造不估算。
缺失数据 → 图表反映真实（断线/缺柱）或调整图表类型。
</HARD-RULE>

### Step 2.4: 写报告

1. 读取 `templates/consulting-report.md` 获取报告结构模板
2. 按 Abstract → Introduction → Body → Conclusion → References 顺序填充
3. 每节遵循 **"Visual Anchor → Data Contrast → Integrated Analysis"**:

1. **Visual Evidence Block**: `![Image Description](Actual_File_Path)`
2. **Data Contrast Table**: Markdown 对比表
3. **Integrated Narrative Analysis**: What → Why → So What（每节 ≥200字）

每节末尾:

- 综合冲突或互补数据
- 揭示深层张力或机会
- 可选: Blockquote `>` 放一句 "One-Liner Truth"

### Insight Depth — "So What" Chain

```
Bad: "Females are 60%. Strategy: Target females."

Good: "Females constitute 60% with a high TGI of 180. This suggests
the purchase decision is driven by aesthetic and social validation
rather than pure utility. Consequently, media spend should pivot
towards visual-heavy platforms (e.g., RED/Instagram) to maximize CTR."
```

### Step 2.5: 自检

- [ ] 所有章节按序存在
- [ ] 图表嵌入正确子章节
- [ ] 每节有 ≥200字分析段落
- [ ] 数据不编造
- [ ] 引用规范遵循 `rules/citation-standards.md`（GB/T 7714-2015）
- [ ] Conclusion 无 bullet points，纯文字综合
- [ ] 无水平线 `---`

---

## 格式与语气标准

### 咨询语音

- **语气**: McKinsey/BCG — 权威、客观、专业
- **数字**: 英文逗号千分位（1,000 非 1，000）
- **数据强调**: **加粗** 关键观点和数字

### 标题约束

- 编号用标准格式（1. / 1.1）
- 禁止: "Chapter", "Part", "Section" 前缀
- 禁止: "Decoding", "DNA", "Secrets", "Unlocking"
- 允许: "Analysis", "Insights", "Assessment"

---

## 质量检查

### Phase 1 checklist

- [ ] 框架覆盖分析域所有自然维度
- [ ] 2-4 框架已选且互补
- [ ] 每章有 Analysis Objective + Logic + Hypothesis
- [ ] 数据需求具体可衡量，含搜索关键词
- [ ] 每章至少一个可视化计划
- [ ] P0/P1/P2 优先级合理
- [ ] 框架可执行 — 数据收集 agent 可直接用 Search Keywords

### Phase 2 checklist

- [ ] **零编造**: 所有数字/图表可追溯到 Data Summary
- [ ] 所有章节按序存在
- [ ] 每节 "Visual Anchor → Data Contrast → Integrated Analysis"
- [ ] 每节 ≥200字分析段落
- [ ] So What 链: Data → Psychology → Strategy
- [ ] 引用 GB/T 7714-2015
- [ ] 无水平线
- [ ] 直接以 `#` 标题开始，无前言