---
name: aidebug
description: AI 驱动自动调试。使用 aidebug CLI 启动程序、设断点、抓变量/调用栈、生成诊断报告。触发词：调试、debug、排查报错、排查bug、查看变量、看调用栈、程序为什么报错、为什么结果不对、变量值是什么。当用户提到程序运行异常、输出不符合预期、需要排查代码逻辑时都应触发此 skill。
---

# aidebug 自动调试 Skill

aidebug 是通过 DAP 协议与语言调试适配器通信的 CLI，暴露 JSON 接口供 AI Agent 消费。本 skill 让 Claude 主动帮用户调试程序：启动 → 设断点 → 捕获状态 → 诊断问题 → 输出报告。

## 调试流程

每次调试任务按以下顺序执行，不可跳步：

```
1. start    → 启动程序，建立调试会话
2. break    → 在关键位置设断点
3. continue → 让程序运行到断点
4. await    → 等待断点命中（超时默认30秒）
5. context  → 获取变量 + 调用栈 + 位置
6. 诊断循环  → 如需更多信息：next/step → await → context（最多3轮）
7. stop     → 结束会话
```

## 命令速查

所有 aidebug 命令通过 Bash 执行，输出为 JSON。

### 会话控制

| 命令 | 用途 |
|------|------|
| `aidebug start <program> [--lang] [-- args] [--stop-on-entry]` | 启动调试。lang 可指定 nodejs/go/python/java，不指定则自动检测 |
| `aidebug start --exec "command" [--lang]` | 执行 shell 命令并 attach（适用于 npm scripts / pnpm dev） |
| `aidebug attach <target> [--lang]` | 附加到运行中的进程。target 为端口或 host:port |
| `aidebug stop` | 结束会话 |
| `aidebug status` | 查看当前状态 |

### 断点

| 命令 | 用途 |
|------|------|
| `aidebug break file:line` | 源码断点 |
| `aidebug break --func name` | 函数断点 |
| `aidebug break --exception` | 异常断点 |
| `aidebug break --cond "expr"` | 条件断点 |
| `aidebug breaks` | 列出所有断点 |
| `aidebug break-remove <id>` | 删除断点 |

### 执行控制

| 命令 | 用途 |
|------|------|
| `aidebug continue` | 继续运行 |
| `aidebug next` | 单步跳过（当前行执行完，不进入函数�� |
| `aidebug step` | 单步进入（进入函数内部） |
| `aidebug finish` | 单步跳出（执行到当前函数返回） |
| `aidebug await [--timeout N]` | 等待下次停止事件，默认超时30秒 |

### 状态检查

| 命令 | 用途 |
|------|------|
| `aidebug context` | 一次性获取：位置 + 变量 + 调用栈（诊断核心命令） |
| `aidebug locals` | 局部变量 |
| `aidebug stack` | 调用栈 |
| `aidebug eval <expr>` | 求值表达式 |
| `aidebug set <var> <value>` | 修改变量值 |
| `aidebug output [--tail N]` | 程序输出 |

### AI 上下文

| 命令 | 用途 |
|------|------|
| `aidebug snapshot` | 结构化快照 |
| `aidebug diff` | 对比上次快照（变量变化） |
| `aidebug report` | 完整调试报告 |

## 断点策略

不要盲目设断点。根据用户描述的问题选择策略：

- **报错/异常** → `aidebug break --exception`（捕获异常抛出点）
- **输出不对** → 在计算结果的关键行设断点：`aidebug break file:line`
- **逻辑分支** → 条件断点只在特定情况停下：`aidebug break file:line --cond "i==5"`
- **函数行为异常** → `aidebug break --func functionName`

首次调试时，先在问题出现附近的 2-3 个关键位置设断点，不要一次设太多。

## 诊断循环

到达断点后用 `aidebug context` 获取完整状态。如果信息不够：

1. `aidebug diff` — 看变量变化
2. `aidebug next` → `aidebug await` → `aidebug context` — 单步追踪
3. `aidebug eval <expr>` — 求值可疑表达式

最多循环 3 轨。超过 3 轨还没定位问题，输出当前已知信息让用户决定下一步。

## 输出格式（分层）

每次诊断输出两层：

### 第一层：原始数据

直接展示 aidebug 命令返回的 JSON，包括：
- 断点命中的文件:行
- 变量值列表
- 调用栈
- 程序输出（如果有）

### 第二层：诊断摘要

基于原始数据提炼：
- **问题定位**：哪个函数、哪一行出了问题
- **根因分析**：为什么这行结果不对（变量值异常、逻辑分支走向错误等）
- **修复建议**：具体改什么、怎么改

## 语言特定注意

| 语言 | 启动方式 | 注意 |
|------|---------|------|
| Node.js (.js) | `aidebug start app.js` | js-debug bootloader 注入调试，源码断点正常工作 |
| Node.js (.ts) | `aidebug start app.ts` | 自动检测 .ts → 用 tsx exec+attach 模式启动（绕过 bootloader 不兼容 tsx 的问题）；自动搜索 node_modules/.bin/tsx 和项目根（package.json）设置 cwd |
| Node.js (npm/pnpm) | `aidebug start --exec "pnpm dev" --lang nodejs` | --exec 模式注入 NODE_OPTIONS=--inspect；必须指定 --lang nodejs |
| Go | `aidebug start main.go` | 需要 go.mod 在同目录或父目录 |
| Python | `aidebug start script.py --lang python` | 推荐 --lang 明确指定 |
| Java | `aidebug start Main.java` | 自动 javac -g 编译未编译的源文件 |

## TypeScript (.ts) 调试说明

aidebug 对 .ts 文件有专门的处理路径：

1. **启动方式**：检测到 .ts/mts/cts 扩展名时，不走 js-debug 的 launch 模式（bootloader 不兼容 tsx），改用 exec+attach 模式：spawn tsx + --inspect + attach_nodejs
2. **tsx 查找**：从 program 路径向上搜索 node_modules/.bin/tsx → CWD → PATH。找不到时报错提示安装 tsx
3. **cwd 设置**：从 program 路径向上查找最近的 package.json 目录作为 cwd，确保 monorepo 依赖能被解析
4. **断点限制**：tsx 在内存中 transpile TypeScript，js-debug attach 模式下无法将文件系统的 .ts 路径映射到 tsx 内部虚拟路径，**源码断点可能显示 verified=false 且不会命中**。解决方案：
   - 优先用 `--exception` 断点捕获运行时错误
   - 用 `--exec` 模式手动指定启动命令（如 `aidebug start --exec "npx tsx app.ts" --lang nodejs`），配合 `output` 查看程序输出诊断
   - 单步调试时用 `next/step + context` 查看变量状态

## 常见问题

- **start 失败** → 检查程序路径是否正确、语言是否指定；.ts 文件检查 tsx 是否已安装
- **start --exec 报 "Child exited with status"** → 子进程启动失败，stderr 会包含具体错误（如模块找不到），检查启动命令和依赖
- **start --exec 报 "Inspect port not ready"** → 10秒内子进程的 inspect 端口未就绪，可能是进程启动慢或端口冲突；检查是否有旧进程占用端口
- **await 超时** → 断点位置可能没被执行到，换位置或用条件断点；.ts 文件的源码断点可能 verified=false（见 TypeScript 调试说明）
- **context 返回空变量** → 可能断点命中时变量还未初始化，step 到下一行再查
- **attach 连不上** → 确认目标进程的调试端口已开启
- **transport error "Resource temporarily unavailable"** → DAP 通信超时，检查进程是否还在运行（aidebug status）

## daemon

aidebug start/attach 时自动启动后台 daemon，无需手动启动。daemon 通过 TCP IPC 通信，端口自动分配。修改 aidebug 代码后需要杀掉旧 daemon 进程（`pkill -f "aidebug --daemon"`）才能加载新二进制。