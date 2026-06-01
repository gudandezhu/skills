# Python 二分搜索 Bug 诊断报告

## 问题

文件: tests/fixtures/python/buggy_binary_search.py
症状: 搜索 91（数组最后一个元素）返回 -1（未找到），应该返回 9

## 复现

输入: arr = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target = 91
预期: return 9
实际: return -1

第一次搜索 target=23 结果正确（return 5），只有边界情况失败。

## aidebug 调试过程

1. aidebug start tests/fixtures/python/buggy_binary_search.py --stop-on-entry
2. aidebug break .../buggy_binary_search.py:22 (在 return -1 设断点)
3. aidebug continue → aidebug await → 断点命中

## 断点命中时的变量快照

断点命中位置: line 22 (return -1), function: binary_search

调用栈:
- binary_search (line 22)
- <module> (line 40) — 第二次调用 binary_search(data, 91)

局部变量:
- arr = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
- target = 91
- left = 9
- right = 9
- mid = 8

全局变量:
- result = 5 (第一次搜索 23 的正确结果)
- target2 = 91

## 根因分析

循环条件是 `while left < right`（line 13）。

当搜索 91 时的执行轨迹:
1. 初始: left=0, right=9 → mid=4, arr[4]=16 < 91 → left=5
2. left=5, right=9 → mid=7, arr[7]=56 < 91 → left=8
3. left=8, right=9 → mid=8, arr[8]=72 < 91 → left=9
4. left=9, right=9 → 条件 `9 < 9` 为 false → 循环退出
5. 执行到 line 22: return -1

关键: left=9, right=9 时 arr[9]=91 就是目标值，但循环条件 `left < right` 不允许 left == right 时进入循环，所以永远不会检查 arr[9]。

这是经典的 off-by-one 错误。

## 修复方案

line 13: `while left < right` 改为 `while left <= right`

修改后当 left=9, right=9 时循环继续执行，mid=9, arr[9]=91 == target=91, return 9。

## 额外建议

line 22 的 `return -1` 在循环条件改为 `<=` 后逻辑上不会被执行（因为循环内所有路径都有 return），但保留作为防御性返回是合理的。
