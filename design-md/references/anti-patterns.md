# DESIGN.md 反模式 & 质量检查清单

## 文档质量反模式（触犯即不合格）

### 1. Token 与散文不一致
- **症状**: YAML 定义 primary 为 `#FF0000`，散文说"冷静的蓝色"
- **修复**: token 值必须和散文描述完全一致。颜色名、用途、情感联想必须对得上实际 hex 值

### 2. Token 孤岛
- **症状**: YAML 定义了 30 个颜色 token，Markdown body 从不引用它们
- **修复**: 在 Markdown 的 Colors section 中给每个关键 token 命名并解释用途

### 3. 无变体组件
- **症状**: 只有 `button-primary`，没有 hover/focus/active 状态
- **修复**: 至少给 button 和 input 加 hover 和 focus 变体

### 4. 间距任意值
- **症状**: padding 值是 `13px`、`37px`、`51px` 等不成规律的数字
- **修复**: 如果项目确实有 spacing system，如实记录。如果是散乱的，推断一个最接近的 base unit 并标注

### 5. "Clean Modern Minimal" 废话
- **症状**: Brand & Style section 写 "clean, modern, minimal design"
- **修复**: 用具体场景和隐喻替代。"像凌晨两点的指挥中心" > "clean and modern"

### 6. 缺少 Key Characteristics 摘要
- **症状**: Brand section 只有散文段落，没有可操作的 bullet 总结
- **修复**: 在 Brand section 末尾加 **Key Characteristics** 小节，6-10 条 bullet，每条是可执行的设计规则

### 7. Typography 纯散文无表格
- **症状**: Typography section 只用段落描述字体大小，没有结构化表格
- **修复**: 必须有排版层级表格（Role/Font/Size/Weight/LineHeight/LetterSpacing/Notes），外加 Principles 子节

### 8. 缺少 Whitespace Philosophy
- **症状**: Layout section 只列 spacing 值，不解释留白策略
- **修复**: 加 **Whitespace Philosophy** 独立段落，解释留白是"darkness as space"还是"precision spacing"

### 9. 缺少 Responsive Behavior section
- **症状**: 响应式信息散落在 Layout 或 Components 中，没有独立 section
- **修复**: 必须有独立 Responsive Behavior section，含 Breakpoints 表格、Touch Targets、Collapsing Strategy

### 10. 缺少 Agent Prompt Guide section
- **症状**: 没有 Quick Color Reference、没有可直接使用的 component prompts
- **修复**: 必须有 Agent Prompt Guide section，含 5-12 个关键颜色、4-5 个 example prompts、iteration guide

### 11. Agent Prompt Guide prompts 不可复制
- **症状**: Example prompts 是抽象描述（"用蓝色按钮"），不含精确 CSS 值
- **修复**: 每个 prompt 必须包含完整 CSS 值（hex、px、font-feature-settings），可直接粘贴给 AI

### 12. 组件描述只有散文
- **症状**: Components section 用自然语言描述按钮"有一个蓝色背景"，但没有 backgroundColor、padding、radius 等精确值
- **修复**: 每个组件变体必须列出精确 CSS 值，参考标杆案例格式

---

## 如实记录原则

这个 skill 的职责是**写文档**，不是**做设计**。

- 项目用了 #3B82F6 -> 如实写 `#3B82F6`，不要改成你觉得更好的颜色
- 项目只有 Inter 一个字体 -> 如实记录，可以在 Do's and Don'ts 建议增加对比
- 项目样式混乱不统一 -> 如实描述，在 Do's and Don'ts 指出不一致的地方

**Do's and Don'ts section 是放建议的地方**，不是 YAML frontmatter。

---

## 质量检查清单

### YAML Frontmatter

- [ ] `version` 和 `name` 字段存在
- [ ] 所有颜色值是 `"#RRGGBB"` 格式，用引号包裹
- [ ] 排版至少有 4 个层级（headline、body、label + 1）
- [ ] 组件使用 `{token.path}` 引用语法，不是硬编码值
- [ ] 变体命名用后缀（`button-primary-hover`），不用修饰词（`hover-button-primary`）

### Markdown Body — 结构

- [ ] Section 顺序：Brand -> Colors -> Typography -> Layout -> Elevation -> Shapes -> Components -> Dos/Donts -> Responsive -> Agent Prompt
- [ ] Brand & Style 有具体情感描述 + Key Characteristics bullet list
- [ ] Colors section 按角色分组（Primary / Interactive / Surface / Border / Status）
- [ ] Typography 有结构化表格 + Principles 子节
- [ ] Typography 解释字体选择理由（Why）
- [ ] Layout 有 Whitespace Philosophy 段落
- [ ] Elevation 有 Shadow/Elevation Philosophy 段落（如有阴影系统）
- [ ] Components 每个变体有精确 CSS 值
- [ ] Do's and Don'ts 存在且有实际内容
- [ ] Responsive Behavior 存在，含 Breakpoints 表 + Touch Targets + Collapsing Strategy
- [ ] Agent Prompt Guide 存在，含 Quick Color Ref + Example Prompts + Iteration Guide

### Markdown Body — Agent Prompt Guide 细节

- [ ] Quick Color Reference：5-12 个关键颜色，一行一个（name + hex）
- [ ] Example Prompts：4-5 个可直接复制的完整 prompt，含精确 CSS 值
- [ ] Iteration Guide：5-7 条编号规则，按优先级排序

### 整体

- [ ] YAML token 值与散文描述一致
- [ ] 没有未定义的 token 引用（所有 `{引用}` 都在 YAML 中有对应定义）
- [ ] 文件总长度合理（400-700 行是健康区间，超过 800 行可能过度设计）
- [ ] 如果 dev server 没启动，文件顶部有注明
