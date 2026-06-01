#!/bin/bash
#
# 并发获取Reddit数据
# 使用bash原生并发，无需额外依赖
#

set -e

# 配置 - 自动检测代理地址
# 在容器内使用 host.docker.internal（Docker）或通过网关访问宿主机
if [ -f /.dockerenv ] || [ -n "$CONTAINER_RUNTIME" ]; then
  # 容器环境：尝试通过网关访问宿主机代理
  GATEWAY=$(ip route 2>/dev/null | grep default | awk '{print $3}' | head -1)
  if [ -n "$GATEWAY" ]; then
    PROXY="http://${GATEWAY}:7897"
  else
    # Apple Container 或其他环境，尝试直接访问
    PROXY="http://host.docker.internal:7897"
  fi
else
  # 宿主机环境
  PROXY="http://127.0.0.1:7897"
fi
OUTPUT_DIR="/tmp/reddit_ai_digest"
USER_AGENT="python:ai-monitor:1.0"
LIMIT_HOT=20   # 热门获取更多
LIMIT_NEW=10   # 最新保持不变

# 默认subreddits
DEFAULT_SUBREDDITS="OpenAI ChatGPT ClaudeAI LocalLLaMA artificial MachineLearning AGI openclaw"

# 使用传入的参数或默认值
SUBREDDITS="${*:-$DEFAULT_SUBREDDITS}"

# 创建输出目录
mkdir -p "$OUTPUT_DIR"

# 计数器
TOTAL=0
SUCCESS=0
FAILED=0

echo "📡 开始获取 Reddit 数据..."
echo "🔗 代理: $PROXY"
echo "📦 热门: $LIMIT_HOT 条 | 最新: $LIMIT_NEW 条"
echo ""

# 并发获取函数
fetch_subreddit() {
    local sr="$1"
    local sr_dir="$OUTPUT_DIR/$sr"
    mkdir -p "$sr_dir"

    local hot_status="hot✗"
    local new_status="new✗"

    # 获取 hot
    if curl -s -x "$PROXY" -H "User-Agent: $USER_AGENT" \
            --connect-timeout 15 --max-time 20 \
            "https://www.reddit.com/r/${sr}/hot.json?limit=$LIMIT_HOT" \
            -o "${sr_dir}/hot.json" 2>/dev/null; then
        if [ -s "${sr_dir}/hot.json" ] && [ "$(head -c 10 "${sr_dir}/hot.json")" != "<html" ]; then
            hot_status="hot✓"
        fi
    fi

    # 获取 new
    if curl -s -x "$PROXY" -H "User-Agent: $USER_AGENT" \
            --connect-timeout 15 --max-time 20 \
            "https://www.reddit.com/r/${sr}/new.json?limit=$LIMIT_NEW" \
            -o "${sr_dir}/new.json" 2>/dev/null; then
        if [ -s "${sr_dir}/new.json" ] && [ "$(head -c 10 "${sr_dir}/new.json")" != "<html" ]; then
            new_status="new✓"
        fi
    fi

    echo "  r/$sr: $hot_status/$new_status"

    # 如果都失败，清理空目录
    if [ "$hot_status" = "hot✗" ] && [ "$new_status" = "new✗" ]; then
        rm -rf "$sr_dir"
        return 1
    fi
    return 0
}

# 导出函数供xargs使用
export -f fetch_subreddit
export PROXY OUTPUT_DIR USER_AGENT LIMIT_HOT LIMIT_NEW

# 并发执行所有请求
for sr in $SUBREDDITS; do
    ((TOTAL++))
    fetch_subreddit "$sr" &
done

# 等待所有后台任务完成
wait

# 统计结果
for sr in $SUBREDDITS; do
    if [ -d "$OUTPUT_DIR/$sr" ]; then
        ((SUCCESS++))
    else
        ((FAILED++))
    fi
done

# 生成汇总
cat > "$OUTPUT_DIR/summary.json" << EOF
{
  "fetched_at": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "total_subreddits": $TOTAL,
  "successful": $SUCCESS,
  "subreddits": [
$(FIRST=true
for sr in $SUBREDDITS; do
    if [ -d "$OUTPUT_DIR/$sr" ]; then
        $FIRST || echo ","
        FIRST=false
        echo "    \"$sr\"" | tr -d '\n'
    fi
done)
  ]
}
EOF

echo ""
echo "📄 汇总: $OUTPUT_DIR/summary.json"
echo "📁 详细数据: $OUTPUT_DIR"
echo ""
echo "✅ 完成! 成功获取 $SUCCESS/$TOTAL 个"
echo ""
echo "💡 下一步: AI将处理 $OUTPUT_DIR 中的数据"
