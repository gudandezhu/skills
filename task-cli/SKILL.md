---
name: task-cli
description: >
  task-cli 使用指南。基于 GitHub 的 AI Agent 任务管理 CLI 工具，通过 GitHub Issues/Labels/PR/Actions
  实现需求拆解→开发→测试→MR→CI验证 全生命周期管理。
  当用户提到 task-cli、task 命令、任务��理、issue 管理、agent 协作、GitHub 项目管理时使用此 skill。
  也适用于用户想了解如何用 task init/plan/start/finish/submit 等命令管理开发流程的场景。
---

# task-cli 使用指南

task-cli 是一个 CLI 工具，让 AI Agent 通过简单命令完成软件开发全生命周期。GitHub Issue 是唯一状态源，`gh` CLI 是唯一外部依赖。

## 前置条件

- 安装：`go install github.com/puyifan/task-cli@latest`（binary 名为 `task-cli`）
- 需要 `gh` CLI 已登录：`gh auth status`
- 在项目根目录执行（需要有 git remote 指向 GitHub repo）

## 状态机

```
todo → planned → in_progress → in_review → testing → ci_pass → done
  │        │          │             │          │          │
  └────────┴──────────┴─────────────┴──────────┴──────────┘
                              ↕
                          blocked
```

每个状态对应 GitHub Label `status:<state>`。

## Agent 角色

| 角色 | 职责 | 命令流程 |
|------|------|----------|
| **Brain Agent** | 全局协调、分配任务、合并代码 | init → plan → assign → review → submit |
| **Developer Agent** | 开发实现 | start → note → finish |
| **Test/CI Agent** | 测试验证 | test → report → ci-status → ci-verify |

## 命令参考

### 初始化（Brain Agent）

```bash
# 首次使用：创建 labels、Project V2、配置文件
task-cli init --project-name "My Project"

# 输出项目配置（给 agent 了解如何 build/test/lint）
task-cli context --json
```

### 规划（Brain Agent）

```bash
# 从 Markdown 需求文件批量创建 Issue
task-cli plan requirements.md --json
```

需求文件格式：
```markdown
## Feature: 用户登录
**Priority:** P1
**Type:** feature
**Depends on:** #38

实现邮箱密码登录。

### Acceptance Criteria
- [ ] 登录表单
- [ ] JWT token 生成
```

支持的 Type：feature, bug, refactor, docs, chore
支持的 Priority：P0-P3

### 状态查询（Any Agent）

```bash
# 查看所有 issue 状态
task-cli status --json

# 查看单个 issue（含 handoff/notes/report）
task-cli status 42 --verbose --json
```

### 任务分配

```bash
# Brain Agent 分配任务
task-cli assign 42 dev-agent

# 查看全局状态
task-cli status --json
```

### 开发流程（Developer Agent）

```bash
# 开始开发：创建分支、转 in_progress
task-cli start 42 --json

# 幂等：已 in_progress 再次 start 不会报错
task-cli start 42 --json

# 记录进度（结构化 comment，agent 间通信）
task-cli note 42 "完成 auth middleware" --json

# 完成开发：创建 PR + handoff comment
task-cli finish 42 --notes "用 JWT 替代 session，token 刷新边界情况待测" --json
task-cli finish 42 --notes "..." --draft --json  # 创建 draft PR
```

### 审查（Brain Agent）

```bash
# 检查 PR + CI + review 状态
task-cli review 42 --check-ci --json
```

### 测试流程（Test/CI Agent）

```bash
# 开始测试
task-cli test 42 --json

# 提交测试报告
task-cli report 42 pass --detail "12 tests passed, 0 failed" --json
task-cli report 42 fail --detail "3 tests failed in auth_test.go" --json

# 查询 CI 状态
task-cli ci-status 42 --json

# 轮询 CI 直到通过（含超时控制）
task-cli ci-verify 42 --timeout 600 --json
```

### 合并（Brain Agent）

```bash
# CI 通过后合并 PR + 关闭 Issue
task-cli submit 42 --json
```

### 异常处理

```bash
# 阻塞：标记 blocked + 写原因 comment
task-cli block 42 --reason "等待外部 API 就绪" --json

# 解除阻塞：恢复到 blocked 前的状态
task-cli unblock 42 --json

# 放弃：回退到 planned
task-cli abandon 42 --json
```

## Agent 间通信

task-cli 在关键转换点自动产生结构化 Issue Comment：

| 命令 | 产生的 Comment 类型 | 标记 |
|------|-------------------|------|
| `task note` | Progress Note | `<!-- task-cli:note -->` |
| `task finish --notes` | Developer Handoff | `<!-- task-cli:developer-handoff -->` |
| `task report` | Test Report | `<!-- task-cli:test-report -->` |
| `task block --reason` | Block Reason | 含 `Previous state: X` |

`task status --verbose` 会解析这些结构化 comment 并聚合输出。

## 全局 Flags

所有命令支持：

| Flag | 说明 |
|------|------|
| `--json` | JSON 输出（agent 解析用） |
| `--dry-run` | 只打印命令不执行 |
| `--repo owner/repo` | 覆盖自动检测的 repo |
| `-v, --verbose` | 显示底层 gh/git 命令 |

## 典型工作流

### 完整生命周期

```bash
# 1. Brain: 初始化项目
task-cli init

# 2. Brain: 规划需求
task-cli plan req.md --json

# 3. Brain: 分配任务
task-cli assign 1 dev-agent

# 4. Developer: 开始开发
task-cli start 1 --json
task-cli note 1 "开始实现 auth 模块" --json

# 5. Developer: 完成开发
task-cli finish 1 --notes "JWT 方案，token 刷新逻辑待完善" --json

# 6. Brain: 审查
task-cli review 1 --check-ci --json

# 7. Tester: 测试
task-cli test 1 --json
task-cli report 1 pass --detail "all green" --json

# 8. CI Agent: 验证
task-cli ci-verify 1 --json

# 9. Brain: 合并
task-cli submit 1 --json
```

### 错误恢复

所有错误包含 machine-readable code + remediation hint，`--json` 模式下输出结构化 JSON：

```json
{
  "status": "error",
  "code": "INVALID_TRANSITION",
  "message": "issue #42 is \"done\", cannot start",
  "remediation": "task status 42"
}
```

常见错误码：
- `ISSUE_NOT_FOUND` — issue 不存在
- `INVALID_TRANSITION` — 状态不允许转换
- `BRANCH_CREATE_FAILED` — 分支创建失败
- `PR_NOT_FOUND` — 没有对应的 PR
- `PR_CREATE_FAILED` — PR 创建失败
- `CI_FAILED` — CI 失败
- `CI_PENDING` — CI 仍在运行
- `NOT_BLOCKED` — issue 未被阻塞
- `INVALID_ARG` — 参数无效
