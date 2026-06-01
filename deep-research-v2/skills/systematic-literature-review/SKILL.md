---
name: systematic-literature-review
description: "INTERNAL: DO NOT invoke directly. 学术文献综述 v2 — arXiv API + 维度驱动 + 并行提取 + 3种引用格式 + 收敛判断。由入口 SKILL.md 加载。"
---

# Systematic Literature Review v2

融合 DeerFlow arXiv 综述 + 维度选择 + 并行 metadata 提取 + 3种引用模板。

## 与单篇论文 review 的区别

本 skill 做**跨多篇论文的广度综合**。用户只给一篇论文 URL → 直接读+分析，不用本 skill。

---

## Phase 1: Plan

确认以下参数（入口澄清步骤可能已覆盖部分）:

- **Topic**: 研究领域（如 "transformer attention variants"）
- **Scope**: 论文数量（默认20，上限50）、可选时间窗口、arXiv 类别
- **Citation format**: APA/IEEE/BibTeX（默认 APA）
- **Dimensions**: 用户选定的调研维度（参考 `rules/research-dimensions.md` 学术综述维度）

<HARD-RULE>
50+ 篇 → 礼貌限制在50，说明超过50综合质量会退化，建议按子主题拆分。
</HARD-RULE>

---

## Phase 2: Search arXiv

```bash
curl -s "http://export.arxiv.org/api/query?search_query=all:<topic>&max_results=<N>&sortBy=relevance" | python3 -c "
import sys, xml.etree.ElementTree as ET
root = ET.fromstring(sys.stdin.read())
ns = {'a': 'http://www.w3.org/2005/Atom'}
for entry in root.findall('a:entry', ns):
    title = entry.find('a:title', ns).text.strip().replace('\n', ' ')
    pid = entry.find('a:id', ns).text.strip()
    print(f'- {pid}  {title}')
"
```

**关键词缩减**: 提取 2-3 个核心关键词，不传完整主题描述。

| 用户说 | 好 | 坏 |
|---|---|---|
| "diffusion models in computer vision" | `"diffusion models" --category cs.CV` | `"diffusion models in computer vision"` |
| "transformer attention variants" | `"transformer attention"` | `"transformer attention variants in NLP"` |

**排序**: 始终用 relevance。需要时间范围用 `--start-date`，不用 submittedDate。

**只搜索一次**。结果不理想也不重试（arXiv 的 relevance 排序就是它了）。0 结果 → 告诉用户放宽条件。

---

## Phase 3: Extract Metadata in Parallel

**必须用 Agent tool 分批提取，不可自己逐篇读。**

### 分批策略

| 论文数 | 批次 | 轮次 | 每轮Agent数 |
|---|---|---|---|
| 1-5 | 1 | 1 | 1 |
| 6-10 | 2 | 1 | 2 |
| 11-15 | 3 | 1 | 3 |
| 16-20 | 4 | 2 | 3+1 |
| 21-25 | 5 | 2 | 3+2 |
| 26-30 | 6 | 2 | 3+3 |
| 31-35 | 7 | 3 | 3+3+1 |
| 36-40 | 8 | 3 | 3+3+2 |
| 41-45 | 9 | 3 | 3+3+3 |
| 46-50 | 10 | 4 | 3+3+3+1 |

每轮 ≤3 Agent。严格顺序执行轮次。

### Agent prompt 模板

```
Execute this task: extract structured metadata and key findings from the following arXiv papers.

Papers:
[Paper 1]
arxiv_id: ...
title: ...
authors: ...
published: ...
abstract: <full abstract text>

For each paper, return a JSON object:
- arxiv_id (string)
- title (string)
- authors (list of strings)
- published_date (string, YYYY-MM-DD)
- research_question (1 sentence)
- methodology (1-2 sentences)
- key_findings (3-5 bullets)
- limitations (1-2 sentences)

Return JSON array. No text outside JSON.
```

批次失败 → 记录受影响论文，继续其余批次。

---

## Phase 4: Synthesize

跨论文综合分析，必须识别:

- **Themes**: 3-6 个重复研究方向
- **Convergences**: 多篇论文共识
- **Disagreements**: 论文间分歧
- **Gaps**: 文献集体性空白

<HARD-RULE>
论文集太小或太异构无法分主题 → 明确说明，不强行编造主题。
**收敛判断**: 参考 `rules/convergence-rules.md`。arXiv 搜索阶段不收敛（只搜一次），综合阶段若信息不足 → 明确标注而非重复搜索。
</HARD-RULE>

### 维度驱动综合

按用户选定维度组织综合分析:

- Research Questions 维度 → 按研究问题分组
- Convergences 维度 → 按共识点组织
- Disagreements 维度 → 按分歧点组织
- Trends 维度 → 按时间/方向梳理趋势

---

## Phase 5: Format & Save

读取对应引用格式模板（仅读用户选的那一个）:

| 格式 | 文件 | 规则 |
|---|---|---|
| APA 7th | `templates/apa.md` | `(Author et al., Year)` in-text |
| IEEE | `templates/ieee.md` | `[N]` 数字引用 |
| BibTeX | `templates/bibtex.md` | `@misc`（不是 `@article`） |

保存报告到 `slr-<topic-slug>-<YYYYMMDD>.md`。

### 聊天中预览

1. Executive Summary — 3-5 句
2. Themes list — 主题名 + 一行注释
3. 论文数 + 文件路径

不内联输出完整报告。

---

## 质量检查

输出前验证:

- [ ] 每篇论文同时出现在 Per-Paper Annotations 和 References
- [ ] 每个 in-text citation 有对应 Reference 条目
- [ ] 引用格式严格遵循选定模板
- [ ] arXiv 论文 BibTeX 用 `@misc`（不是 `@article`）
- [ ] 综合分析 > 列举（不只是逐篇摘要）
- [ ] 用户选定维度均已覆盖