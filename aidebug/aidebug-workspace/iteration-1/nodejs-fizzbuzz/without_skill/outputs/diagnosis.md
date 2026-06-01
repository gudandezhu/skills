# FizzBuzz Bug 诊断报告

## 程序

`tests/fixtures/nodejs/buggy_fizzbuzz.js` -- Node.js FizzBuzz 实现，n=20

## 症状

数字 15 输出 "Buzz"，期望 "FizzBuzz"。

完整错误输出:
```
1, 2, Fizz, 4, Buzz, Fizz, 7, 8, Fizz, Buzz, 11, Fizz, 13, 14, Buzz, 16, 17, Fizz, 19, Buzz
```

第 15 位（索引 14）为 "Buzz"，应为 "FizzBuzz"。

## 调试过程

工具: aidebug CLI

1. `aidebug start --lang nodejs --stop-on-entry` 启动调试
2. `aidebug break tests/fixtures/nodejs/buggy_fizzbuzz.js:16` 在 `results.push("Buzz")` 行设断点
3. 三次 `continue + await + snapshot` 捕获所有命中

## 调试证据

### 命中 1: i=5
- 断点位置: line 16 (`results.push("Buzz")`)
- i = 5
- results = `['1', '2', 'Fizz', '4']`
- 分析: 5 % 5 === 0 为 true，进入第一个 if 分支，push "Buzz"。正确。

### 命中 2: i=10
- 断点位置: line 16 (`results.push("Buzz")`)
- i = 10
- results = `['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz']`
- 分析: 10 % 5 === 0 为 true，进入第一个 if 分支，push "Buzz"。正确。

### 命中 3: i=15 (BUG)
- 断点位置: line 16 (`results.push("Buzz")`)
- i = 15
- results = `['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14']` (14 个元素)
- 分析: 15 % 5 === 0 为 true，**进入第一个 if 分支**，push "Buzz"。
- 问题: 15 同时是 3 和 5 的倍数（即 15 的倍数），应该输出 "FizzBuzz"，但 `i % 5 === 0` 条件先把它截获了。

## 根因

条件判断顺序错误。代码逻辑:

```
line 15: if (i % 5 === 0)       <- 先检查 5 的倍数
line 16:     push("Buzz")
line 17: else if (i % 3 === 0)  <- 再检查 3 的倍数
line 18:     push("Fizz")
line 19: else if (i % 15 === 0) <- 最后检查 15 的倍数（永远不可达）
line 20:     push("FizzBuzz")
```

当 i=15 时:
- `15 % 5 === 0` → true → 走进第一个分支，push "Buzz"，跳过后续所有 else if
- `i % 15 === 0` 分支永远不可达，因为任何 15 的倍数也必然是 5 的倍数，先被 line 15 截获

## 修复方案

将条件判断顺序调整为: 先检查 15 的倍数，再检查 3，再检查 5:

```
if (i % 15 === 0) {
    results.push("FizzBuzz");
} else if (i % 3 === 0) {
    results.push("Fizz");
} else if (i % 5 === 0) {
    results.push("Buzz");
} else {
    results.push(String(i));
}
```

关键原则: 更具体的条件（15 的倍数）必须放在更一般的条件（5 的倍数、3 的倍数）之前，否则会被一般条件提前截获。

## 影响范围

所有既是 3 又是 5 的倍数的数: 15, 30, 45, 60, 75, 90... 在本程序 n=20 范围内，只有 15 受影响。
