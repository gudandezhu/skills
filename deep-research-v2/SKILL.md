---
description: "深度调研引擎 v2 — 融合多方法论+维度驱动+收敛停止+对比矩阵+项目适配。用法: /deep-research-v2 <主题> [--mode <方法论>] [--compare <候选>] [--focus <维度>] [--adapt]"
allowed_args: "*"
---

# Deep Research v2

融合 DeerFlow 广度编排 + Deep-Research 精度维度 的调研引擎。

## 参数

| 参数 | 默认 | 说明 |
|---|---|---|
| `<topic>` | — | 调研主题 |
| `--mode` | 交互选择 | 方法论: `general` / `github` / `literature` / `consulting` |
| `--compare` | — | 对比模式候选列表，逗号分隔。如 "drizzle,prisma,postgres.js" |
| `--focus` | — | 聚焦维度，逗号分隔。如 "performance,security,ecosystem" |
| `--adapt` | false | 启用项目适配评估（扫描当前代码库） |

参数作为预填充提示，减少澄清轮数，不覆盖用户确认的意图。

## Action

### Step 1: 解析参数

提取 `<topic>`。缺失则用 `AskUserQuestion`（中文）要求补充。

若 `--compare` 提供则默认进入**对比模式**（通用深度调研 + 对比矩阵）。

### Step 2: 选择方法论

若 `--mode` 已指定，跳过选择。否则用 `AskUserQuestion`（中文）：

```json
{
  "questions": [{
    "question": "请选择调研方法论：",
    "header": "方法论",
    "multiSelect": false,
    "options": [
      {"label": "通用深度调研", "description": "多源网络调研，适合技术/行业/趋势。支持对比模式"},
      {"label": "GitHub 项目调研", "description": "gh CLI + WebSearch 深度分析开源项目，owner/repo 格式"},
      {"label": "学术文献综述", "description": "arXiv 论文系统综述，APA/IEEE/BibTeX 引用"},
      {"label": "咨询级研究报告", "description": "麦肯锡/BCG 风格，框架驱动分析，市场/竞争/行业"}
    ]
  }]
}
```

### Step 3: 澄清维度

若 `--focus` 或 `--compare` 已指定，跳过。否则用 `AskUserQuestion`（中文）确认：

- 调研维度选择（从 `rules/research-dimensions.md` 加载对应方法论维度集，multiSelect）
- 是否启用项目适配评估（`--adapt` 已指定则跳过）

对比模式额外确认：候选列表、核心问题。

**硬约束**: 最大 2 轮 AskUserQuestion，每轮 ≤4 问题。参数已覆盖的跳过。

### Step 4: 加载 Skill

| 选择 | 加载 |
|---|---|
| 通用深度调研 | `skills/deep-research/SKILL.md` |
| GitHub 项目调研 | `skills/github-deep-research/SKILL.md` |
| 学术文献综述 | `skills/systematic-literature-review/SKILL.md` |
| 咨询级研究报告 | `skills/consulting-analysis/SKILL.md` |

### Step 5: 加载总纲

所有方法论执行时遵循总纲 `skills/deep-research-v2/SKILL.md` 中的：

- **并行编排** — max 3 Agent 并发
- **收敛停止** — 参考 `rules/convergence-rules.md`
- **引用规范** — 参考 `rules/citation-standards.md`
- **质量检查** — 循环检测 + 引用核查

### Step 6: 执行调研

按所选方法论 + 总纲约束 + 用户确认的维度/对比/适配设定执行。