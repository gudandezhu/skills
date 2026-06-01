---
name: reddit-ai-digest
description: Reddit AI + GitHub Trending 技术资讯速递。获取 Reddit AI 社区技术讨论 + GitHub 近期热门 AI 项目，过滤非技术内容，生成中文摘要。
---

# Reddit AI + GitHub Trending 技术资讯速递

获取 Reddit AI 社区技术讨论 + GitHub 近期热门 AI 项目，过滤非技术内容，生成中文摘要。

## 执行步骤

### 1. 获取数据（并行执行）

```bash
# Reddit 数据
~/.claude/skills/reddit-ai-digest/scripts/fetch_reddit.sh

# GitHub Trending（7天内高星新项目）
~/.claude/skills/reddit-ai-digest/scripts/fetch_github_trending.sh
```

两个脚本同时运行。Reddit 数据存入 `/tmp/reddit_ai_digest/`，GitHub 数据存入 `/tmp/reddit_ai_digest/github_trending.json`。

### 2. 筛选内容

**保留**: 模型发布/更新、技术突破、开源项目、本地部署、API开发、性能优化

**过滤**: 政治/军事、商业争议、梗图/meme、纯讨论/提问、项目预告

### 3. 输出格式

#### Reddit 部分

```markdown
### ⭐ [新] 标题
**来源**: r/xxx | 热度: xxx+ | [原文链接](https://reddit.com/xxx)

摘要内容...
```

已读标记: ⭐ [新] / ✗ [已读]

#### GitHub Trending 部分

```markdown
### owner/repo ⭐ xxx (+yyy/周)
语言: Python | [GitHub](https://github.com/xxx)

一句话描述...
```

筛选标准：展示全部项目，按周 star 增长排序，不限类别。标注语言和一句话描述。不过滤非 AI 项目。

### 4. 更新历史

历史文件: `~/.claude/skills/reddit-ai-digest/history.json`

```json
{
  "read_posts": {"post_id": timestamp},
  "last_updated": "ISO时间"
}
```

### 5. 输出位置

摘要保存到: `/Users/puyifan/Documents/ai资讯/MM.DD-HH.md`

文件名格式：`月.日-小时`，例如 `04.10-11.md`（4月10日11时）

## 展示数量

- Reddit 热门: 20-25条
- Reddit 最新: 3-5条（仅重大进展）
- Reddit 开源: 8-10条
- GitHub Trending: 全部项目（按周 star 增长排序，不限类别）

用户说"展示更多"可增加到每分类25条。
