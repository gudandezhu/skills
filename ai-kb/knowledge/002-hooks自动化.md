---
id: 002
title: 用hooks自动化重复任务
tags: [Claude Code, 自动化, 效率]
created: 2026-05-28
source: 日常使用总结
---

## 场景
每次对话都要重复做的事情（如检查lint、格式化、测试）

## 方法
1. 在 `.claude/settings.json` 中配置hooks
2. 设置触发条件（如每次编辑文件后）
3. 自动执行相应命令

## 示例
```json
{
  "hooks": {
    "post_edit": ["npm run lint:fix"]
  }
}
```

## 注意事项
- hooks是自动执行的，不需要每次手动触发
- 适合lint、格式化、类型检查等重复性任务
- 不要把耗时太长的命令放在hook里
