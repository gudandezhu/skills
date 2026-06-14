---
id: 015
title: agent-browser eval 用IIFE避免全局变量冲突
tags: [agent-browser, 浏览器采集, 踩坑]
created: 2026-06-11
---

## 场景
用 agent-browser eval --stdin 多次执行含 `const g=...` 的脚本提取 CSS 时,第二次起报 `SyntaxError: Identifier 'g' has already been declared`。

## 方法
eval 会话保留全局作用域,顶层 `const/let` 声明会累积冲突。两个规避点:
1. 用 IIFE 包裹整段:`(()=>{ const hex=...; const gx=...; return JSON.stringify(o); })()`
2. 顶层禁止用 `return`(会报错),只能用末尾表达式或 IIFE 内 return

## 示例
```bash
agent-browser eval --stdin <<'EOF'
(()=>{
const hex=(c)=>{...};
const gx=(el)=>{...};
return JSON.stringify({body:gx(document.body)});
})()
EOF
```

## 注意事项
- exit code 1 但无报错信息时,先用 `2>&1 | tail` 看真实 SyntaxError
- RGB→HEX 转换:`c.match(/[\d.]+/g)`,若有 alpha 且≠1 则保留 rgba 原样(半透明遮罩)
