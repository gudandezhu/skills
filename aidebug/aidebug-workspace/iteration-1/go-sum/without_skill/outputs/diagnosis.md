# buggy_sum.go 诊断报告

## 问题

`sumRange(1, 5)` 返回 `10`，期望 `15`。差值恰好为 `5`（即 end 参数本身）。

## 根因

第 9 行循环条件使用 `i < end`（小于），应为 `i <= end`（小于等于）。

```go
for i := start; i < end; i++ {   // BUG: < 跳过了 end
```

循环在 `i` 到达 `5` 时不满足 `i < 5` 就退出了，所以 `5` 从未被加到 total。

## 调试过程

通过 Delve 逐行执行 `sumRange`，观察变量值：

| 循环次数 | i（进入循环体时） | total（累加前） | total（累加后） |
|---------|-----------------|---------------|---------------|
| 1       | 1               | 0             | 1             |
| 2       | 2               | 1             | 3             |
| 3       | 3               | 3             | 6             |
| 4       | 4               | 6             | 10            |
| --      | i=5 时不满足 i < 5，循环结束 | | |

实际累加: 1+2+3+4 = 10
期望累加: 1+2+3+4+5 = 15

## 修复

第 9 行 `<` 改为 `<=`：

```go
for i := start; i <= end; i++ {
```

## aidebug 工具反馈

调试过程中发现 aidebug Go 适配器存在以下问题：

1. 不使用 --stop-on-entry 时，程序在 start 命令返回前就已跑完，daemon 随即退出，无法设断点
2. 使用 --stop-on-entry 时，设断点导致 Delve DAP 服务端崩溃（"Server disconnected unexpectedly"）
3. daemon 旧的 session 状态未正确清理，新 start 后 status 显示上一个程序的调试信息
4. 这些是 aidebug Go 适配器的已知兼容性问题，最终通过直接调用 dlv CLI 完成调试
