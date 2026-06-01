# GitHub Research Report Template — v2

GitHub 项目深度调研报告模板，9 段式 + 维度驱动 + 置信度分级。

---

```markdown
# {{TOPIC}} GitHub Research Report

- **Research Date:** {{DATE}}
- **Confidence Level:** {{CONFIDENCE_LEVEL}}
- **Subject:** {{SUBJECT}}
- **Dimensions:** {{DIMENSIONS}}

---

## Repository Information

- **Name:** {{REPO_NAME}}
- **Description:** {{REPO_DESC}}
- **URL:** {{REPO_URL}}
- **Stars:** {{STARS}}
- **Forks:** {{FORKS}}
- **Open Issues:** {{ISSUES}}
- **Language(s):** {{LANGUAGES}}
- **License:** {{LICENSE}}
- **Created At:** {{CREATED_AT}}
- **Updated At:** {{UPDATED_AT}}

---

## Executive Summary

{{2-3_SENTENCE_OVERVIEW_WITH_KEY_METRICS}}

<!-- Include inline citations: [citation:Title](URL) -->

---

## Chronological Timeline

### PHASE 1: {{PHASE_NAME}}

{{PHASE_PERIOD_AND_CONTENT_WITH_CITATIONS}}

### PHASE 2: {{PHASE_NAME}}

{{PHASE_PERIOD_AND_CONTENT_WITH_CITATIONS}}

### PHASE 3: {{PHASE_NAME}}

{{PHASE_PERIOD_AND_CONTENT_WITH_CITATIONS}}

---

## Dimension Analysis

(按用户选定维度组织，每个维度一个 section)

### {{DIMENSION_NAME}}

{{DIMENSION_FINDINGS_WITH_CITATIONS}}

**Sources:**
- {{SOURCE_TITLE}} — {{SOURCE_URL}}

---

## Architecture / System Overview

```mermaid
flowchart TD
    A[Component A] --> B[Component B]
    B --> C[Component C]
```

{{ARCHITECTURE_DESCRIPTION}}

---

## Metrics & Impact Analysis

### Key Metrics

| Metric | Value | Assessment |
|---|---|---|
| {{METRIC}} | {{VALUE}} | {{ASSESSMENT}} |

---

## Comparative Analysis

(如适用，与竞品对比)

| Feature | {{SUBJECT}} | {{COMPETITOR_1}} | {{COMPETITOR_2}} |
|---|---|---|---|
| {{FEATURE}} | {{VALUE}} | {{VALUE}} | {{VALUE}} |

---

## Strengths & Weaknesses

### Strengths

{{STRENGTHS_WITH_EVIDENCE}}

### Areas for Improvement

{{WEAKNESSES_WITH_EVIDENCE}}

---

## Project Adaptation Assessment

(仅当 --adapt 启用时包含。)

### Current Stack Impact

| Area | Impact | Details |
|---|---|---|
| {{DEPENDENCY_AREA}} | {{IMPACT_LEVEL}} | {{IMPACT_DETAILS}} |

---

## Sources

### Primary Sources

{{PRIMARY_SOURCES}}

### Media Coverage

{{MEDIA_SOURCES}}

### Community Sources

{{COMMUNITY_SOURCES}}

---

## Confidence Assessment

**High Confidence (90%+) Claims:**
{{HIGH_CONFIDENCE_CLAIMS}}

**Medium Confidence (70-89%) Claims:**
{{MEDIUM_CONFIDENCE_CLAIMS}}

**Lower Confidence (50-69%) Claims:**
{{LOW_CONFIDENCE_CLAIMS}}

---

## Research Methodology

This report was compiled using:

1. **GitHub API analysis** — Commits, issues, PRs, activity metrics
2. **Multi-source web search** — Broad discovery and targeted queries
3. **Content extraction** — Official docs, technical articles, media coverage
4. **Cross-referencing** — Verification across independent sources
5. **Dimension-driven analysis** — Organized by user-selected dimensions
6. **Convergence-stopped research** — Dimensions stopped when 2 consecutive rounds yielded no new information

**Research Depth:** {{DEPTH_LEVEL}}
**Time Scope:** {{TIME_PERIOD}}
**Dimensions covered:** {{DIMENSIONS}}
```