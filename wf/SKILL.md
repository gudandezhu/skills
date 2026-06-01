---
name: wf
description: "Workflow CI 管线控制器。强制 CC 按固定流程执行任务，类似 CI/CD pipeline。CC 提交作业，CLI 校验判定，必须通过关卡才能进入下一步。Triggers on 'workflow', 'pipeline', '跑流程', '测试流程', 'review 流程', '部署流程', 'itest pipeline', 'wf', '管线', '流水线'. 任何需要多步骤固定流程的任务都应使用此 skill。"
---

# Workflow CI — Agent 管线控制器

Workflow CI 是 Agent 的 CI/CD 系统。CC 像开发者一样提交代码（submit），CLI 像流水线一样校验判定（passed/failed）。必须通过当前关卡才能进入下一步。

## 定位

- **CLI**：门卫，只做拦截、判定、建议
- **CC**：开发者，执行工作、派 subagent、管上下��
- CC **不能**决定流程走向，只能等 CLI 告诉你行不行

## 命令

CLI 路径：`node ~/.claude/skills/wf/scripts/wf.mjs`

### list — 查看可用 workflow 和进行中的流程

```bash
node ~/.claude/skills/wf/scripts/wf.mjs list
```

### start — 开始流程

```bash
node ~/.claude/skills/wf/scripts/wf.mjs start <workflow-name> --input '<json>'
```

### check — 拦截：这步能做吗？

```bash
node ~/.claude/skills/wf/scripts/wf.mjs check <runId> [step]
```

不传 step → 返回当前状态摘要（当前步骤、已完成步骤、循环状态）。

### submit — 交作业

```bash
node ~/.claude/skills/wf/scripts/wf.mjs submit <runId> '<json>'
```

返回 `passed: true/false`，不通过时带 `issues` 和 `suggestions`。

## 执行纪律

每个 workflow 任务 **必须** 按以下循环执行：

```
1. node wf.mjs start <workflow> --input '<json>'     → 拿到 runId
2. node wf.mjs check <runId>                          → 确认当前步骤
3. 执行工作（自己做或派 subagent）
4. node wf.mjs submit <runId> '<output>'              → 交作业
5. 如果 passed=false → 根据 issues/suggestions 修正 → 回到步骤 4
6. 如果 passed=true  → 回到步骤 2（下一步）
7. 直到 nextStep=END
```

**禁止事项：**
- 禁止跳步（submit 前必须 check 确认）
- 禁止跳过 submit（做完必须交作业）
- 禁止自行决定流程走向（只有 CLI 能判）
- allowed=false 时立即停止，回到当前步骤

## 多流程并行

同一个项目可以同时跑多个 workflow，每个有独立 runId：

```bash
node wf.mjs start testing-pipeline --input '...'
# → runId: run_abc

node wf.mjs start code-review --input '...'
# → runId: run_def

# 分别提交
node wf.mjs submit run_abc '...'
node wf.mjs submit run_def '...'

# 切换回来时先 check 恢复上下文
node wf.mjs check run_abc
```

## 断点续跑

CC 会话中断后，新会话中：

```bash
node wf.mjs list
# → 看到 activeRuns

node wf.mjs check <runId>
# → 恢复上下文：当前步骤、已完成步骤、state
```

## Workflow 定义

Workflow YAML 文件放在项目 `.claude/workflows/` 目录下。

### 示例

```yaml
name: test-demo
version: "1.0"
description: "简单测试 workflow"

state:
  name:      { type: string, required: true }
  analysis:  { type: string }
  result:    { type: string }
  passed:    { type: boolean }
  fixRound:  { type: number, default: 0, reducer: sum }

steps:
  - id: analyze
    next: validate
    validate:
      rules:
        - field: analysis
          check: notEmpty
          message: "分析结果不能为空"

  - id: validate
    loop:
      counter: fixRound
      max: 2
      onExhaust: pass
    validate:
      rules:
        - field: passed
          check: isTrue
          message: "验证未通过"
    routes:
      - condition: "passed == false && fixRound < 2"
        next: analyze
        sideEffects:
          fixRound: "+1"
      - condition: "default"
        next: report

  - id: report
    next: END
    validate:
      rules:
        - field: result
          check: notEmpty
          message: "报告不能为空"
```

### YAML Schema 关键字段

**state**: 全局状态定义
- `type`: string | number | boolean | object | array
- `required`: start 时必填
- `default`: 初始值
- `reducer`: `sum`（循环累加）| `last`（覆盖，默认）

**steps[].validate.rules**: 校验规则
- `notEmpty`: 非空
- `minLength`: 字符串最小长度
- `gte` / `lte`: 数字范围
- `isTrue`: 布尔为 true
- `contains`: 字符串包含
- `match`: 正则匹配

**steps[].routes**: 条件路由
- `condition`: 表达式（`field == value && field2 < 3`）
- `next`: 匹配时的下一跳
- `sideEffects`: 副作用（`fixRound: "+1"`）

**steps[].loop**: 循环控制
- `counter`: 计数器字段名
- `max`: 最大循环次数
- `onExhaust`: `pass`（降级通过）| `fail`（终止）

## 完整交互示例

```
CC: node wf.mjs start test-demo --input '{"name":"登录测试"}'
CLI: {"runId":"run_abc","currentStep":"analyze","status":"running"}

CC: (自己做 analyze，或派 subagent)

CC: node wf.mjs submit run_abc '{"analysis":"AC提取完成..."}'
CLI: {"passed":true,"nextStep":"validate","issues":[]}

CC: node wf.mjs submit run_abc '{"passed":false}'
CLI: {"passed":false,"nextStep":"analyze","issues":["验证未通过"],
      "suggestions":["passed: 期望 isTrue..."],"loopInfo":{"current":1,"max":2}}

CC: (根据 suggestions 修正，重新提交 analyze)

CC: node wf.mjs submit run_abc '{"analysis":"修正后..."}'
CLI: {"passed":true,"nextStep":"validate","issues":[]}

CC: node wf.mjs submit run_abc '{"passed":true}'
CLI: {"passed":true,"nextStep":"report","issues":[]}

CC: node wf.mjs submit run_abc '{"result":"验收报告..."}'
CLI: {"passed":true,"nextStep":"END","status":"completed"}
```
