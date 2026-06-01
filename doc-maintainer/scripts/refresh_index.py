#!/usr/bin/env python3
"""doc-maintainer: 刷新 CLAUDE.md 文档索引

Usage:
    python refresh_index.py <project-root>

功能：
    扫描 docs/*.md（扁平，不递归子目录），重新生成 CLAUDE.md 中���文档索引。
    不修改 docs/ 下的任何文件，只更新 CLAUDE.md 的索引章节。
"""

import sys
from pathlib import Path

# 将同目录加入 path 以导入公共模块
sys.path.insert(0, str(Path(__file__).parent))
from common import generate_index, update_claude_md


def main():
    if len(sys.argv) < 2:
        print(f"用法: python {sys.argv[0]} <project-root>")
        sys.exit(1)

    root = Path(sys.argv[1]).resolve()
    if not root.is_dir():
        print(f"错误: {root} 不是目录")
        sys.exit(1)

    index_content = generate_index(root)
    if not index_content:
        print("未找到 docs/ 目录或无 .md 文件")
        sys.exit(1)

    update_claude_md(root, index_content)


if __name__ == "__main__":
    main()
