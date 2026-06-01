# Research Report Template — v2

融合通用深度调研 + 对比模式 + 项目适配的报告模板。

---

```markdown
# {{TOPIC}} Research Report

## Overview

{{ONE_LINE_CONCLUSION}}

**Research mode:** {{MODE}} (单主题深挖 / 对比模式)
**Methodology:** 通用深度调研 v2
**Key question:** {{KEY_QUESTION}}
**Date:** {{DATE}}

---

## Research Background & Objectives

{{RESEARCH_BACKGROUND}}

### Research Scope

| Dimension | Value |
|---|---|
| Topic | {{TOPIC}} |
| Mode | {{MODE}} |
| Dimensions covered | {{DIMENSIONS}} |
| Candidates | {{CANDIDATES}} |
| Project adaptation | {{PROJECT_ADAPTATION}} |
| Convergence applied | Yes |

---

## {{DEEP_DIVE_SECTION_TITLE}}

### {{DIMENSION_NAME}}

{{DIMENSION_FINDINGS}}

**Sources:**
- {{SOURCE_TITLE}} — {{SOURCE_URL}}

---

## {{COMPARISON_SECTION_TITLE}}

(对比模式专用。单主题深挖模式删除此段。)

### {{CANDIDATE_NAME}}

#### {{DIMENSION_NAME}}

{{CANDIDATE_FINDINGS}}

**Sources:**
- {{SOURCE_TITLE}} — {{SOURCE_URL}}

---

## Comparison Matrix

(对比模式专用。横向对比表。)

| Dimension | {{CANDIDATE_1}} | {{CANDIDATE_2}} | {{CANDIDATE_3}} |
|---|---|---|---|
| {{DIMENSION_1}} | {{ASSESSMENT}} | {{ASSESSMENT}} | {{ASSESSMENT}} |
| {{DIMENSION_2}} | {{ASSESSMENT}} | {{ASSESSMENT}} | N/A |

### Analysis

{{WHAT_WHY_SO_WHAT_ANALYSIS_MIN_200_WORDS}}

### Recommendation

推荐: {{CANDIDATE}} — {{REASON}}

Confidence: {{CONFIDENCE_LEVEL}} — {{CONFIDENCE_REASON}}

---

## Project Adaptation Assessment

(仅当 --adapt 启用时包含。)

{{PROJECT_ADAPTATION_DETAILS}}

### Current Stack Impact

| Area | Impact | Details |
|---|---|---|
| {{DEPENDENCY_AREA}} | {{IMPACT_LEVEL}} | {{IMPACT_DETAILS}} |

---

## Risks & Caveats

{{RISKS_AND_CAVEATS}}

| Risk | Severity | Mitigation |
|---|---|---|
| {{SPECIFIC_RISK}} | {{RISK_SEVERITY}} | {{MITIGATION}} |

---

## Sources

| Source | URL | Used for |
|---|---|---|
| {{SOURCE_TITLE}} | {{SOURCE_URL}} | {{SOURCE_SECTION}} |
```