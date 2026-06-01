---
name: itest
description: E2E 集成测试入口。真实启动服务器 + Playwright 浏览器操作，验证完整用户流程。Triggers on "itest", "/itest", "integration test", "run integration tests", "写集成测试", "跑集成测试", "集成测试", "测试集成". 默认 e2e 模式（真实 HTTP + 真实浏览器），可 --mode unit 降级为 mock 单元测试。
---

# /itest �� 集成测试统一入口

**默认模式：e2e** — 真实启动服务器，Playwright 驱动浏览器，验证完整用户流程。

## 参数解析

从用户输入中提取以下信息：

### 必需
- **AC**：Gherkin 格式的验收标准。三种来源：
  1. 直接作为参数提供（`/itest Given... When... Then...`）
  2. 文件路径（`/itest path/to/ac.md`）
  3. 自然语言描述（自动转换为 Gherkin AC）

### 可选 flags
- `--mode e2e|unit|quick|standard|full` — 显式指定模式，**默认 e2e**
- `--diff <ref>` — Code Diff 来源（仅 unit 模式使用）
- `--project <path>` — 项目目录，默认当前目录
- `--baseUrl <url>` — e2e 目标服务器地址，默认 `http://localhost:3333`
- `--start` — 自动启动 dev server（如服务器未运行）

### 解析规则

1. 如果第一个参数是文件路径（以 `/`、`./`、`../` 开头或以 `.md`/`.feature` 结尾）→ 作为 AC 文件读取
2. 如果以 `Given` 开头 → 作为内联 Gherkin AC
3. `--` 开头的 token → 解析为 flag
4. 其余文本 → 作为自然语言描述，自动转换为 Gherkin AC

## 模式说明

### E2E 模式（默认）

**触发条件**：未指定 `--mode` 或 `--mode e2e`

**核心原则**：真实环境，零 mock。

**执行流程**：

1. **环境准备**
   - 检查 dev server 是否运行（`curl baseUrl` 或 `curl baseUrl/api/health`）
   - 未运行 + 有 `--start` → 启动 `pnpm dev`，等待就绪
   - 未运行 + 无 `--start` → 提示用户先启动，或自动启动（需确认）
   - 检查 Playwright 浏览器已安装（`npx playwright install --with-deps chromium`）

2. **AC 转换为 Playwright 测试**
   - 每个 Gherkin Scenario → 一个 Playwright test case
   - Given → 前置数据准备（通过 API 或 UI 操作）
   - When → 用户操作（浏览器点击、填写、导航）
   - Then → 断言（页面元素、URL、API 响应、数据库状态）

3. **测试执行**
   - 使用 Playwright MCP 工具驱动真实浏览器
   - 每步操作后截图留证
   - 验证 UI 可见状态 + API 返回数据一致性

4. **结果报告**
   - 通过/失败场景数
   - 失败截图路径
   - 覆盖的用户流程列表

**E2E 测试写法规范**：
```typescript
// 测试文件放在 e2e/ 目录
// 每个测试独立，不依赖其他测试的执行顺序
// 使用唯一标识（如时间戳）避免数据冲突
// 通过 UI 操作触发，断言 UI 反馈 + API 状态
```

### Unit 模式

**触发条件**：`--mode unit` 或 `--mode quick`/`standard`/`full`

降级为 mock 环境单元测试。适用于：
- 快速验证 API 路由逻辑
- 无需真实浏览器
- CI 环境无 GUI

详细规则见原 quick/standard/full 分级，但明确标注为"非真实 e2e"。

## 执行步骤

### Step 1：解析参数 + 模式判定

```
[itest] 模式: e2e (默认)
[itest] AC: X 条
[itest] 目标: {baseUrl}
[itest] Dev Server: 已运行/未运行
[itest] 项目: {path}
```

如果用户指定 `--mode unit`，降级输出：
```
[itest] 模式: unit (mock 环境，非真实 e2e)
```

### Step 2：环境检查（e2e 模式专属）

1. 检查 dev server 可达性
2. 检查 Playwright 可用性
3. 检查 e2e/ 目录存在
4. 任何检查失败 → 给出修复命令，暂停等待

### Step 3：生成 + 执行测试

**e2e 模式**：
1. 从 AC 生成 Playwright 测试代码到 `e2e/` 目录
2. 启动 Playwright 浏览器
3. 逐场景执行：真实 UI 操作 → 真实 API 调用 → 断言
4. 失败时截图，记录错误信息
5. 全部执行完毕后汇总结果

**unit 模式**：
1. 从 AC 生成 vitest 测试代码
2. 直接运行 `npx vitest run`
3. 报告结果

### Step 4：输出结果

```
[itest] 结果: X 通过 / Y 失败 / Z 跳过
[itest] 测试文件: {path}
[itest] 截图目录: {path} (e2e 模式)
[itest] 耗时: Xs
```

## 边界情况

| 场景 | 处理 |
|------|------|
| Dev server 未运行 | 提示启动命令或自动启动（需确认） |
| Playwright 未安装 | 运行 `npx playwright install --with-deps chromium` |
| AC 格式不完整 | 从项目代码自动推断完整流程 |
| e2e 测试失败 | 截图 + 错误日志 + 建议修复 |
| 用户只说了 `/itest` 无参数 | 报错，显示用法说明 |
| 浏览器超时 | 自动重试 1 次，增加 timeout |

## 用法示例

```
# 默认 e2e：真实浏览器测试
/itest 创建任务到走完整个生命周期

# 指定 AC 文件 + e2e
/itest ./specs/task-lifecycle.feature

# 降级为 mock 单元测试
/itest --mode unit Given 用户已登录 When 创建任务 Then 状态为 pending

# 指定服务器地址
/itest --baseUrl http://localhost:3000 创建任务并删除

# 自动启动 dev server
/itest --start 测试看板页面展示
```
