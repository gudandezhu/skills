# Python 二分搜索 Bug 诊断报告

## 原始数据

### 断点命中信息

- 文件: `tests/fixtures/python/buggy_binary_search.py:22`
- 函数: `binary_search`
- 调用来源: `<module>` 第40行（第二次搜索 target2=91）

### 局部变量

| 变量 | 类型 | 值 |
|------|------|------|
| arr | list | [2, 5, 8, 12, 16, 23, 38, 56, 72, 91] |
| target | int | 91 |
| left | int | 9 |
| right | int | 9 |
| mid | int | 8 |

### 全局变量

| 变量 | 类型 | 值 |
|------|------|------|
| data | list | [2, 5, 8, 12, 16, 23, 38, 56, 72, 91] |
| result | int | 5 (第一次搜索 23 的正确结果) |
| target2 | int | 91 |

### 调用栈

1. binary_search (line 22) — 当前位置
2. <module> (line 40) — 调用入口

### 表达式求值

- `arr[9]` = 91 (等于 target)
- `left < right` = False (9 < 9)

### 程序输出

```
Searching for 23 in [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
Found at index 5

Searching for 91 in [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
(断点命中时输出未完成)
```

## 诊断摘要

### 问题定位

`binary_search` 函数第13行的 while 循环条件 `while left < right` 存在 off-by-one 错误。当搜索目标恰好位于数组最后一个位置（或 left == right 的位置）时，循环提前退出，导致目标元素未被检查，函数错误地返回 -1。

### 根因分析

二分搜索在缩小搜索范围时，`left` 和 `right` 逐渐逼近目标位置。当 `left == right == 9` 时：

1. `mid = (9 + 9) // 2 = 9`（但这是上一次循环的 mid=8 后 left 被更新为 9）
2. 循环条件 `left < right` 即 `9 < 9` 为 False
3. 循环不执行，直接跳到第22行 `return -1`
4. `arr[9] == 91 == target`，但这个元素从未被比较

循环在最后一轮迭代时 mid=8，`arr[8] == 72 < 91`，所以 `left = mid + 1 = 9`。此时 `left == right == 9`，循环退出。正确的实现应该在 `left == right` 时继续循环，检查最后一个元素。

### 修复建议

将第13行的循环条件从 `while left < right` 改为 `while left <= right`。

修改前：
```python
while left < right:  # BUG: should be left <= right
```

修改后：
```python
while left <= right:
```

这样当 `left == right == 9` 时循环仍会执行，`mid = 9`，`arr[9] == 91 == target`，返回正确索引 9。

### 影响范围

此 bug 影响所有目标元素恰好需要在 `left == right` 条件下才能匹配的场景。不仅是最后一个元素，任何在二分搜索过程中 left 和 right 收敛到同一位置的元素都会被遗漏。

## aidebug 工具问题发现

调试过程中发现 aidebug 的 `set_breakpoint` 方法存在断点替换 bug：DAP 协议的 `setBreakpoints` 是替换式的（每次调用替换该文件所有断点），但 `set_breakpoint` 只传入新断点，导致之前的断点被清除。在 stop-on-entry 模式下，stop-on-entry 断点被清除后程序立即执行完毕退出。

修复：在 `src/session/session.rs` 的 `set_breakpoint` 方法中收集同文件已有断点一并传入，同时在 `start_stdio_adapter` 中将 stop-on-entry 断点存入 `self.breakpoints`。
