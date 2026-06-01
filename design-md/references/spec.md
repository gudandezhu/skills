# Google Stitch DESIGN.md 规范

> 来源: https://github.com/google-labs-code/design.md/blob/main/docs/spec.md

## 文件结构

```
---
version: "alpha"
name: "项目名"
description: "描述"
colors:
  ...
typography:
  ...
rounded:
  ...
spacing:
  ...
components:
  ...
---

# 文档标题（可选 h1）

## Brand & Style
...

## Colors
...
（后续 sections）
```

两部分：
1. YAML frontmatter — 机器��读 design tokens
2. Markdown body — 人类可读设计指导

---

## YAML Token Schema

### 顶层字段

| 字段 | 类型 | 必需 | 说明 |
|------|------|------|------|
| version | string | 否 | 当前 "alpha" |
| name | string | 是 | 项目名 |
| description | string | 否 | 一句话描述 |

### Colors

```yaml
colors:
  <token-name>: <Color>  # "#RRGGBB" 格式
```

推荐 token 命名：
- `primary`, `primary-60`, `primary-40` — 主色 + 透明度变体
- `on-primary` — 文字在 primary 上的颜色
- `secondary`, `tertiary` — 辅色
- `neutral`, `neutral-variant` — 中性色
- `surface`, `on-surface` — 背景/文字
- `error`, `on-error` — 错误状态
- `outline`, `outline-variant` — 边框

### Typography

```yaml
typography:
  <token-name>:
    fontFamily: "Font Name"
    fontSize: "16px"
    fontWeight: "400"
    lineHeight: "1.6"
    letterSpacing: "0em"           # 可选
    fontFeature: '"cv01"'          # 可选
    fontVariation: "wdth 100"      # 可选
```

推荐层级命名：
- `headline-display`, `headline-lg`, `headline-md`, `headline-sm`
- `body-lg`, `body-md`, `body-sm`
- `label-lg`, `label-md`, `label-sm`
- `title-lg`, `title-md`, `title-sm`

### Rounded

```yaml
rounded:
  none: "0px"
  sm: "4px"
  md: "8px"
  lg: "16px"
  xl: "28px"
  full: "9999px"
```

### Spacing

```yaml
spacing:
  base: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  gutter: "16px"
  margin: "24px"
```

### Components

```yaml
components:
  <component-name>:
    backgroundColor: "{colors.primary}"    # 引用 colors token
    textColor: "{colors.on-primary}"       # 引用 colors token
    typography: "{typography.label-md}"    # 引用 typography token
    rounded: "{rounded.md}"               # 引用 rounded token
    padding: "10px 24px"
    size: "40px"
    height: "48px"
    width: "100%"
```

**变体命名**：用后缀，如 `button-primary` + `button-primary-hover` + `button-primary-active`

**支持的组件属性**：
- `backgroundColor`, `textColor` — 引用 colors
- `typography` — 引用 typography
- `rounded` — 引用 rounded
- `padding`, `size`, `height`, `width` — 直接值

### Token 引用语法

`{path.to.token}` — 花括号引用：
- `{colors.primary}`
- `{typography.label-md}`
- `{rounded.md}`

---

## Markdown Body 规范

### Section 顺序（强制）

1. **Brand & Style**（或 Overview）— 必需
2. **Colors** — 必需
3. **Typography** — 必需
4. **Layout & Spacing**（或 Layout）— 必需
5. **Elevation & Depth**（或 Elevation）— 可选
6. **Shapes** — 可选
7. **Components** — 可选
8. **Do's and Don'ts** — 可选
9. **Responsive Behavior** — 必需
10. **Agent Prompt Guide** — 必需

规则：
- 可省略 section，但存在的 section 必须按此顺序
- 所有 section 用 `##`（h2）标题
- 可选 `#`（h1）作为文档标题
- 重复 section 标题 = 错误

### 每个 Section 的内容要求

**Brand & Style**：品牌个性（3-5 个形容词）、目标用户画像、UI 应唤起的情感。当 agent 没有具体 token/规则可参考时，靠这段做高层风格决策。必须包含 **Key Characteristics** bullet list（6-10 条可操作设计规则）。

**Colors**：色彩体系设计理念。给颜色取名、解释用途和情感联想。说明主色/辅色/中性色的角色分工。按角色分组（Primary / Interactive / Surface / Border / Status）。

**Typography**：��版层级设计。为什么选这个字体（不是只列参数），标题和正文的对比策略，行高和字间距的考虑。必须包含结构化表格（Role/Font/Size/Weight/LineHeight/LetterSpacing/Notes）和 **Principles** 子节。

**Layout & Spacing**：网格模型（几栏、对称/不对称）、间距哲学（4px/8px 基数）、容器最大宽度。必须包含 **Whitespace Philosophy** 独立段落。

**Elevation & Depth**：视觉层级策略。阴影系统（几层、每层的含义），或替代方案（色调分层、边框对比）。如有阴影，加 **Shadow Philosophy** 段落。

**Shapes**：圆角语言。不同圆角值的语义（0px = 精确严谨，9999px = 友好圆润）。

**Components**：组件的视觉和交互描述。每个变体需精确 CSS 值（backgroundColor、textColor、padding、radius、border）。

**Do's and Don'ts**：实践指南。什么设计决策是对的、什么是反模式。

**Responsive Behavior**：Breakpoints 表格（Name/Width/Key Changes）、Touch Targets、Collapsing Strategy（Hero/导航/卡片/间距变化）、Image Behavior。

**Agent Prompt Guide**：Quick Color Reference（5-12 个关键颜色）、Example Component Prompts（4-5 个可直接复制 prompt）、Iteration Guide（5-7 条编号规则）。

---

## CLI 工具

```bash
# 安装
npm install -g @google/design.md

# 校验 DESIGN.md
npx @google/design.md lint DESIGN.md

# 对比两个版本
npx @google/design.md diff DESIGN-v1.md DESIGN-v2.md

# 导出为 Tailwind theme
npx @google/design.md export --format tailwind DESIGN.md

# 导出为 W3C DTCG 格式
npx @google/design.md export --format dtcg DESIGN.md

# 输出规范文本（可注入 prompt）
npx @google/design.md spec
```

### Lint 检查项
- YAML 语法
- Section 顺序
- 重复 section 标题
- 断引用（引用了不存在的 token）
- WCAG 对比度
- 孤立 token（定义了但未被引用的 token）
