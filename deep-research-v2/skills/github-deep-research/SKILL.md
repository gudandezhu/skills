---
name: github-deep-research
description: "INTERNAL: DO NOT invoke directly. GitHub 项目调研 v2 — gh CLI 4轮 + 维度驱动 + 置信度分级 + 收敛停止 + 项目适配。由入口 SKILL.md 加载。"
---

# GitHub Deep Research v2

融合 DeerFlow gh CLI 4轮方法论 + 维度选择 + 置信度分级 + 收敛停止。

## 输入格式

`owner/repo` — 如 "langchain-ai/langgraph"。入口已解析并确认。

---

## 维度驱动

维度来源 = 用户在入口确认的维度集，参考 `rules/research-dimensions.md` GitHub 项目维度。

<HARD-RULE>
不可自造维度，不可遗漏用户选定维度。
</HARD-RULE>

---

## 4 轮研究工作流

### Round 1: GitHub API（不可跳过）

使用 `gh` CLI 获取原始数据:

```bash
gh repo view <owner>/<repo>
gh api repos/<owner>/<repo>/readme --jq .content | base64 -d
gh api repos/<owner>/<repo>/git/trees/main?recursive=1
gh api repos/<owner>/<repo>/languages
gh api repos/<owner>/<repo>/contributors
gh api repos/<owner>/<repo>/commits?per_page=50
gh api repos/<owner>/<repo>/issues?state=all&per_page=30
gh api repos/<owner>/<repo>/pulls?state=all&per_page=30
gh api repos/<owner>/<repo>/releases
```

根据选定维度选择需要的 API 端点，不调用无关端点。

### Round 2: Discovery（3-5 WebSearch）

广度探索:

- 项目概述和关键术语
- 官方网站/文档
- 主要竞品

### Round 3: Deep Investigation（5-10 WebSearch + WebFetch）

深度挖掘选定维度:

- 每个维度 WebSearch 精确关键词
- WebFetch 重要来源全文
- 标记交叉验证结果

<HARD-RULE>
**收敛停止**: 参考 `rules/convergence-rules.md`。某维度收敛后跳过后续搜索。
**引用规范**: 参考 `rules/citation-standards.md`。
</HARD-RULE>

### Round 4: Deep Dive

- 分析 commit 历史时间线
- 审查 issues/PRs 了解功能演进
- 检查 contributor 活跃度

---

## 置信度分级

每个声明标注置信度:

| 置信度 | 条件 |
|---|---|
| High (90%+) | 官方文档、GitHub数据、多源交叉验证 |
| Medium (70-89%) | 单一可靠来源、近期文章 |
| Low (50-69%) | 社交媒体、未验证声明、过时信息 |

---

## 来源优先级

1. 官方文档/仓库（最高）
2. 技术博客（Medium, Dev.to）
3. 权威新闻
4. 社区讨论（Reddit, HN）
5. 社交媒体（最低，仅情感倾向）

---

## 项目适配（如启用）

参考 `rules/project-adaptation.md`:

- 扫描当前代码库中是否已使用该项目或同类项目
- 评估引入/替换的影响
- 输出 Current Stack Impact 表

---

## 输出

1. 读取 `templates/github-report.md` 获取报告结构
2. 保存报告为 `research_<topic>_<YYYYMMDD>.md`

### 9 段式报告结构

1. Metadata Block — 日期、置信度、主题
2. Executive Summary — 2-3句概览含关键指标
3. Chronological Timeline — 阶段性时间线
4. Key Analysis — 维度驱动的深度分析
5. Metrics & Comparisons — 表格、增长数据
6. Strengths & Weaknesses — 平衡评估
7. Sources — 分类引用
8. Confidence Assessment — 按置信度分级声明
9. Research Methodology — 调研方法说明

### Mermaid 图表

适用场景嵌入 mermaid:

- 时间线 → gantt
- 架构 → flowchart
- 市场份额 → pie/bar

---

## 格式规则

- 中文内容: 全角标点
- 技术术语: 首次出现附Wiki/doc URL
- 表格: 度量、对比
- 代码块: 技术示例
- Mermaid: 架构、时间线、流程