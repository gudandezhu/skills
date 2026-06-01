# Research Dimensions — v2

4 套方法论各有专属维度集。对比模式有独立维度集。

## 通用深度调研

### 单主题深挖

| 维度 | 核心/可选 | 说明 |
|---|---|---|
| Overview & Positioning | Core | 定位、解决的问题 |
| Architecture & Concepts | Core | 内部设计、关键抽象 |
| Learning Curve | Core | 入门难度、前置知识 |
| Ecosystem & Community | Optional | 包生态、活跃度、企业采用 |
| Performance & Benchmarks | Optional | 性能数据、资源消耗 |
| Security | Optional | 安全模型、漏洞记录 |
| Version & Stability | Optional | 发布节奏、破坏性变更策略 |
| Trends & Future | Optional | 发展方向、预测 |

### 对比模式

| 维度 | 核心/可选 | 说明 |
|---|---|---|
| Overview & Positioning | Core | 各候选定位、目标用户、理念 |
| Ecosystem & Community | Core | 包生态、社区规模、背书 |
| Performance & Benchmarks | Core | 对比基准、资源使用 |
| Developer Experience | Core | API设计、文档质量、调试工具 |
| Learning Curve | Core | 入门时间、迁移路径 |
| Security | Optional | 漏洞历史、安全架构 |
| Migration Cost | Optional | 采用或切换成本 |
| Version & Stability | Optional | 发布稳定性、兼容性 |
| Project Adaptation | Optional | 对当前项目的适配度（启用 --adapt 时激活） |

## GitHub 项目调研

| 维度 | 核心/可选 | 说明 |
|---|---|---|
| Repo Metadata | Core | stars/forks/issues/license/language |
| Architecture & Design | Core | 代码架构、核心模块、设计决策 |
| Activity & Health | Core | commit频率、contributor活跃度、release节奏 |
| Community & Adoption | Optional | 社区规模、生态系统、企业案例 |
| Competitor Landscape | Optional | 同类项目对比 |
| Roadmap & Issues | Optional | 发展方向、关键issue趋势 |
| Code Quality | Optional | 测试覆盖、CI/CD、文档质量 |

## 学术文献综述

| 维度 | 核心/可选 | 说明 |
|---|---|---|
| Research Questions | Core | 论文要解决的核心问题 |
| Methodology | Core | 使用的实验/分析方法 |
| Key Findings | Core | 主要结论和贡献 |
| Convergences | Optional | 多篇论文共识 |
| Disagreements | Optional | 论文间分歧 |
| Gaps | Optional | 文献集体性空白 |
| Trends | Optional | 研究方向趋势 |

## 咨询级研究报告

维度由分析框架决定，不预设固定维度集。框架选择流程：

1. 识别分析域（市场/品牌/消费者/金融/行业/投资/竞争）
2. 选择 2-4 个互补框架（SWOT/PEST/Porter/STP/BCG/TAM等）
3. 从框架推导分析维度
4. 每个维度映射到章节骨架

常见域→维度映射见 `skills/consulting-analysis/SKILL.md`。

---

## AskUserQuestion 中如何使用

维度选择环节（入口 Step 3）：

1. 加载对应方法论维度集
2. Core 维度预选，Optional 维度可选
3. multiSelect 允许用户增删
4. 用户自定义维度优先级高于预定义
5. 对比模式启用时，自动激活 "Project Adaptation" 维度（如 --adapt）