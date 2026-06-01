# Citation Standards — v2

所有方法论统一引用规范。

## 硬约束

> **所有外部来源信息必须引用。无引用 = 不写该声明。**

## 内联引用格式

```markdown
声明内容 [citation:来源标题](URL)
```

示例：
```markdown
Rust 在 2026 年安全市场增长 40% [citation:Rust Security Report](https://example.com/report)。
```

## Sources Section 格式

每个报告末尾必须有 Sources section：

```markdown
## Sources

| Source | URL | Used for |
|---|---|---|
| 来源标题 | URL | 用于哪些维度 |
```

每条必须是可点击的 markdown 链接。内联 `[citation:Title](URL)` 仅用于正文，Sources 用 `[Title](URL) - Description`。

## 引用优先级

1. **官方文档/仓库** — 最高权重
2. **技术博客** (Medium, Dev.to) — 第二级
3. **权威新闻** — 第三级
4. **社区讨论** (Reddit, HN) — 第四级，标注为观点
5. **社交媒体** — 最低权重，仅用于情感倾向

## 学术综述专用

arXiv 综述使用独立引用模板：

| 格式 | 模板文件 | 适用场景 |
|---|---|---|
| APA 7th | `templates/apa.md` | 默认，社科/大多数CS期刊 |
| IEEE | `templates/ieee.md` | IEEE会议/期刊，数字引用 `[N]` |
| BibTeX | `templates/bibtex.md` | LaTeX用户，机器可读引用 |

**关键**: arXiv 论文在 BibTeX 中用 `@misc`，不用 `@article`。

## 咨询报告专用

内联引用用 markdown 链接格式，References section 按 **GB/T 7714-2015** 格式。

## 禁止事项

- 禁止写无引用的外部来源声明
- 禁止忘记从搜索结果提取 URL
- 禁止在 Sources 中使用纯文本标题（必须是链接）
- 禁止编造来源（URL 必须来自搜索结果）