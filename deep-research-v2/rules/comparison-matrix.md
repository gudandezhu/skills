# Comparison Matrix — v2

对比模式专用输出规范。

## 硬约束

> **对比模式必须输出横向对比表。所有候选在同一维度上直接对标。**

## 矩阵格式

```markdown
## Comparison Matrix

| Dimension | 候选1 | 候选2 | 候选3 |
|---|---|---|---|
| 维度1 | 评估 | 评估 | 评估 |
| 维度2 | 评估 | 评估 | N/A |
| 维度3 | 评估 | 评估 | 评估 |
```

## 评估内容要求

- 不是简单"好/坏"，而是**具体事实+定性判断**
- 例如: "Rust: 编译时安全保证，0 runtime overhead | Go: runtime GC，defer panic recovery | Python: 动态类型，依赖mypy"
- 缺失数据标注 **N/A** + 说明为何缺失

## 维度来源

维度来自用户确认的维度集（入口 Step 3），参考 `rules/research-dimensions.md` 对比模式维度。

## 矩阵后必须跟上分析段

矩阵表不是终点。每张矩阵后必须有 ≥200 字综合分析段：

1. **What** — 数据揭示了什么
2. **Why** — 差异的根本原因
3. **So What** — 对选择决策的影响

## 推荐 + 置信度

矩阵分析后输出推荐和置信度：

```markdown
## Recommendation

推荐: [候选名] — [原因，1-2句]

Confidence: [High/Medium/Low] — [置信度原因]
```

| 置信度 | 条件 |
|---|---|
| High | 所有核心维度有充分数据，多源交叉验证 |
| Medium | 部分维度数据不足，但核心维度有结论 |
| Low | 关键维度缺失，推荐基于有限证据 |