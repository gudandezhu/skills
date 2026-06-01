# buggy_sum.go 诊断报告

## 第一层：原始数据

### 断点命中 #1 — buggy_sum.go:9（循环体，第一次迭代）

**位置**: main.sumRange, line 9 (`total += i`)

**变量**:
| 变量 | 类型 | 值 |
|------|------|-----|
| start | int | 1 |
| end | int | 5 |
| total | int | 0 |
| ~r0 (返回值) | int | 0 |

**调用栈**:
1. main.sumRange — buggy_sum.go:9
2. main.main — buggy_sum.go:16
3. runtime.main — runtime/proc.go:283
4. runtime.goexit — runtime/asm_arm64.s:1223

---

### 断点命中 #2 — buggy_sum.go:12（return 语句）

**位置**: main.sumRange, line 12 (`return total`)

**变量**:
| 变量 | 类型 | 值 |
|------|------|-----|
| start | int | 1 |
| end | int | 5 |
| total | int | 10 |
| ~r0 (返回值) | int | 0 |

**调用栈**:
1. main.sumRange — buggy_sum.go:12
2. main.main — buggy_sum.go:16
3. runtime.main — runtime/proc.go:283
4. runtime.goexit — runtime/asm_arm64.s:1223

---

## 第二层：诊断摘要

### 问题定位

**函数**: `sumRange`，**行**: 第 9 行循环条件 `i < end`

**现象**: sumRange(1, 5) 返回 10，期望返回 15。

### 根因分析

循环条件使用 `i < end`（小于），当 i 递增到 5 时，`5 < 5` 为 false，循环终止。循环体只执行了 i=1,2,3,4 四次，累加结果 = 1+2+3+4 = 10。

正确的 sumRange(1,5) 应累加 1+2+3+4+5 = 15。end=5 被排除在循环之外。

这是经典的 off-by-one 错误：`<` 应为 `<=`。

**变量证据**:
- 断点 #1: total=0（首次进入循环体，还未累加）
- 断点 #2: total=10（循环结束后，只有 1+2+3+4=10，缺少 5）
- end=5 但循环从未执行 i=5 的迭代

### 修复建议

将第 9 行：
```
for i := start; i < end; i++ {
```
改为：
```
for i := start; i <= end; i++ {
```

`<` 改 `<=`，循环将包含 end 值，total = 1+2+3+4+5 = 15。
