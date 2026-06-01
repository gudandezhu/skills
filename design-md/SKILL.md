---
name: design-md
description: "DESIGN.md 生成器。扫描项目源码 + 启动 dev server + 浏览器观察真实 UI，生成符合 Google Stitch 规范的 DESIGN.md。当用户提到 '生成 design.md'、'design.md'、'设计系统文档'、'design system doc'、'design tokens'、'创建 design.md'、'补写 design.md'、'提取设计 token' 时触发。也在用户提到 UI 设计规范、品牌视觉语言、或需要 AI agent 生成一致 UI 时使用。"
---

# DESIGN.md 生成器

扫描项目代码 -> 启动项目 -> 浏览器观察真实 UI -> 生成符合 [Google Stitch 规范](https://github.com/google-labs-code/design.md)的 DESIGN.md。

## 核心理念

DESIGN.md 不是 token 列表，不是 Figma 导出，不是组件库文档。它是**设计师向新来的开发者解释品牌视觉语言**的语义文档。Token 告诉你用什么，散文告诉你为什么用、什么时候用。

## 执行流程

### Step 1: 读源码，建立设计意图

扫描优先级（按信息密度排序）：

1. `tailwind.config.*` / `postcss.config.*` — 设计 token 的权威来源
2. `src/theme/**` / `src/styles/**` / `src/design-tokens.*` — CSS 变量和 token 定义
3. `*.css` / `*.scss` — `:root` 变量、`@font-face`、全局样式
4. `src/components/**/*.{tsx,jsx,vue,svelte,html}` — 采样 5-8 个典型组件（Button, Card, Input, Nav, Modal 等），看实际用的 class/style
5. `package.json` / `requirements.txt` / `Gemfile` / `go.mod` — 识别技术栈和 UI 框架
6. `public/` 或 `index.html` — 全局字体加载、meta 信息

**重点看什么：**
- 重复出现的颜色值 -> 候选 primary/secondary/surface
- 重复出现的字体声明 -> 候选 typography 层级
- 组件间的间距规律 -> 推断 spacing base unit
- 圆角值分布 -> 推断 rounded scale
- 条件样式（hover/focus/disabled）-> 组件变体

### Step 2: 启动 dev server，浏览器观察真实 UI

源码只能告诉你"写了什么"，浏览器才能告诉你"看起来什么样"。

1. **启动项目**：根据技术栈找 dev 命令
   - Node.js: `npm run dev` / `yarn dev` / `pnpm dev`
   - Python/Django: `python manage.py runserver`
   - Ruby/Rails: `bundle exec rails server`
   - Go: `go run .` 或 `air`
   - 其他：从 README / Makefile / docker-compose.yml 找启动方式
   - **启动失败**（缺依赖、环境变量、复杂配置）-> 跳过浏览器观察，仅基于源码生成，并在 DESIGN.md 顶部注明

2. **用 agent-browser 打开页面**（CDP 协议），观察：
   - 整体视觉感受 -> Brand & Style section 的情感定位
   - 颜色在真实页面中的角色（哪个是主色、辅色、背景色）-> 比源码中 hex 值的频率分析更准确
   - 排版层级在真实内容中的对比度 -> 验证 typography 层级是否合理
   - 间距节奏 -> 验证 spacing scale
   - 组件的实际外观和交互状态 -> Components section 的描述基础

3. **执行 token 提取**：在 CDP 中注入 `scripts/extract-tokens.js` 的内容，拿到 computed styles 的精确数据

4. **截图关键页面**作为视觉参考（首页、表单页、列表页等典型视图）

### Step 3: 合并源码数据 + 浏览器数据，生成 DESIGN.md

源码数据解决"token 在哪定义的"，浏览器数据解决"token 实际长什么样"。合并原则：

- **颜色**：浏览器提取的频率 + 源码中的语义变量名 -> 精确的语义映射
- **排版**：浏览器提取的 computed styles + 源码中的 class 定义 -> 确认哪些是设计意图、哪些是浏览器默认值
- **间距**：浏览器提取的实际值 + 源码中的 spacing scale -> 验证 scale 覆盖度
- **组件**：浏览器中看到的实际外观 + 源码中的组件实现 -> 写出准确的散文描述

**关键**：Markdown body 的散文必须基于**浏览器中看到的样子**来写，不是基于源码中的 class 名来猜。一个 `btn-primary` class 实际渲染出来可能和你想象的不一样。

---

## 文件结构（双轨制）

每个 DESIGN.md 由两部分组成：

1. **YAML frontmatter**（`---` 围栏）— 机器可读的 design tokens
2. **Markdown body** — 人类可读的设计理念和指导

## 11 个标准 Section（严格顺序）

存在顺序不可调换，可省略但不乱序：

| # | Section | 别名 | 必需 | 内容 |
|---|---------|------|------|------|
| 1 | Brand & Style | Overview | 是 | 品牌个性、目标用户、UI 应唤起的情感反应 |
| 2 | Colors | — | 是 | 色彩体系，至少 primary 色板 |
| 3 | Typography | — | 是 | 排版层级，9-15 个层级 |
| 4 | Layout & Spacing | Layout | 是 | 网格系统、间距标尺、容器宽度 |
| 5 | Elevation & Depth | Elevation | 否 | 阴影系统或替代方案 |
| 6 | Shapes | — | 否 | 圆角半径体系 |
| 7 | Components | — | 否 | 组件原子样式 + 变体 |
| 8 | Do's and Don'ts | — | 否 | 实践指南和反模式 |
| 9 | Responsive Behavior | — | 是 | 断点、触控目标、折叠策略、图片行为 |
| 10 | Agent Prompt Guide | — | 是 | 快速颜色摘要 + 预置组件级 prompt + 迭代指南 |

### Section 内容细则

**Brand & Style** — 必须包含：
- 2-3 段散文描述整体视觉感受（基于浏览器观察）
- **Key Characteristics**：6-10 条 bullet 总结，每条是可操作的设计规则（如 "Weight 300 as signature headline weight"），不是空泛形容词

**Typography** — 必须包含：
- 排版层级表格：Role | Font | Size | Weight | Line Height | Letter Spacing | Notes
- **Principles 子节**：4-6 条编号原则，解释字体选择理由和排版策略

**Layout & Spacing** — 必须包含：
- **Whitespace Philosophy**：独立段落解释留白策略（如"darkness as space"、"precision spacing"）
- 间距 base unit 和 scale

**Elevation & Depth** — 如存在阴影系统：
- Elevation 层级表格：Level | Treatment | Use
- **Shadow/Elevation Philosophy**：独立段落解释为什么这样设计

**Components** — 每个组件变体需包含：
- 精确 CSS 值（backgroundColor、textColor、padding、radius、border）
- Hover/Focus/Active 状态描述

**Responsive Behavior** — 必须包含：
- **Breakpoints 表格**：Name | Width | Key Changes
- **Touch Targets**：按钮、导航等触控目标尺寸
- **Collapsing Strategy**：Hero、导航、卡片、间距在断点间的变化
- **Image Behavior**：图片和截图的响应式规则

**Agent Prompt Guide** — 必须包含：
- **Quick Color Reference**：5-12 个关键颜色值，一行一个
- **Example Component Prompts**：4-5 个可直接粘贴给 AI 的组件 prompt，包含精确 CSS 值
- **Iteration Guide**：5-7 条编号规则，按优先级排序

---

## YAML Frontmatter 规范

```yaml
---
version: "alpha"
name: "项目名"
description: "一句话描述"
colors:
  primary: "#RRGGBB"
  primary-60: "#RRGGBB"
  on-primary: "#RRGGBB"
  surface: "#RRGGBB"
  on-surface: "#RRGGBB"
  secondary: "#RRGGBB"
  tertiary: "#RRGGBB"
  neutral: "#RRGGBB"
  error: "#RRGGBB"
typography:
  headline-display:
    fontFamily: "Font Name"
    fontSize: "48px"
    fontWeight: "700"
    lineHeight: "1.1"
    letterSpacing: "-0.02em"
  headline-lg:
    fontFamily: "Font Name"
    fontSize: "32px"
    fontWeight: "600"
    lineHeight: "1.2"
    letterSpacing: "-0.01em"
  body-md:
    fontFamily: "Font Name"
    fontSize: "16px"
    fontWeight: "400"
    lineHeight: "1.6"
  label-md:
    fontFamily: "Font Name"
    fontSize: "14px"
    fontWeight: "500"
    lineHeight: "1.4"
rounded:
  none: "0px"
  sm: "4px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  full: "9999px"
spacing:
  base: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  gutter: "16px"
  margin: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: "10px 24px"
  button-primary-hover:
    backgroundColor: "#RRGGBB"
---
```

组件变体用后缀命名（`button-primary-hover`），token 引用语法 `{colors.primary}`。

## Markdown Body 写法要求

- 每个 section 2-4 段**有态度的散文**，不是干巴巴的参数列表
- 给颜色取名（如 "Track Terracotta"、"Void Black"），解释用途和情感联想
- 排版 section 要解释**为什么选这个字体**，不只是列参数
- 组件 section 用自然语言描述交互行为和视觉状态变化
- **Typography 必须有结构化表格**（Role/Font/Size/Weight/LineHeight/LetterSpacing/Notes），不能纯散文
- **Color 必须按角色分组**（Primary / Interactive / Surface / Border / Status），不能扁平列表
- **组件变体必须有精确 CSS 值**（backgroundColor、padding、radius、border），不能只有散文描述
- **Agent Prompt Guide 的 example prompts 必须可直接复制使用**，包含完整 CSS 值和 font-feature-settings

---

## 质量守卫

生成任何 DESIGN.md 之前，先读 `references/anti-patterns.md`。

**文档质量必检项（必须通过）：**
- [ ] Brand & Style section 有具体情感描述，不是"clean modern minimal"
- [ ] Brand & Style 末尾有 **Key Characteristics** bullet list（6-10 条可操作设计规则）
- [ ] 所有颜色 token 都被 prose section 引用过
- [ ] YAML frontmatter 的 token 引用语法正确（`{colors.primary}` 花括号）
- [ ] Section 顺序符合规范（11 个 section，Responsive Behavior 和 Agent Prompt Guide 必需）
- [ ] 没有未定义的 token 引用（所有 `{引用}` 都在 YAML 中有定义）
- [ ] YAML token 值与 Markdown prose 描述一致（不能 YAML 写 `#FF0000` 散文说"冷静的蓝色"）
- [ ] Typography section 有结构化表格（Role/Font/Size/Weight/LineHeight/LetterSpacing/Notes）
- [ ] Typography section 有 **Principles** 子节（4-6 条编号原则）
- [ ] Layout & Spacing 有 **Whitespace Philosophy** 段落
- [ ] Components 每个变体有精确 CSS 值（不只有散文）
- [ ] Responsive Behavior section 存在，含 Breakpoints 表格、Touch Targets、Collapsing Strategy
- [ ] Agent Prompt Guide section 存在，含 Quick Color Reference、Example Prompts、Iteration Guide
- [ ] Agent Prompt Guide 的 Example Prompts 可直接复制使用（含完整 CSS 值和 font-feature-settings）

**如实记录原则：** 项目如果真用了 #3B82F6 或 Inter 单字体，DESIGN.md 必须如实记录，不要擅自改成"更好的"选择。你是在**写文档**，不是在**做设计**。改进建议可以放在 Do's and Don'ts section。

**生成后自检：** 逐条检查上面的必检项。如果触犯了任何一条，直接修复后输出，不要问用户。

---

## 参考文件

| 文件 | 内容 | 何时读取 |
|------|------|----------|
| `references/spec.md` | Google 官方 DESIGN.md 规范全文 | 需要确认 schema 细节、token 类型、组件属性时 |
| `references/examples.md` | 3 个真实 DESIGN.md 样例（不同风格） | 需要参考具体写法和风格时 |
| `references/anti-patterns.md` | 常见反模式和质量检查清单 | 生成前必读，确保质量 |
| `scripts/extract-tokens.js` | 浏览器 token 提取脚本（CDP 注入） | Step 2 浏览器观察时使用 |

**加载策略：** 除非明确需要，不要提前加载参考文件。按需读取。
