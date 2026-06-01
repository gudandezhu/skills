#!/usr/bin/env python3
"""doc-maintainer: 公共模块

供 init_docs.py 和 refresh_index.py 共享的函数和常量。
"""

from pathlib import Path

# 已知文档的用途描述
DOC_DESCRIPTIONS = {
    "product.md": "产品定位、用户画像、差异化、核心交互原则",
    "architecture.md": "系统架构、模块结构、数据流、执行后端",
    "design.md": "品牌语调、视觉哲学、交互原则、反模式、技术设计",
    "roadmap.md": "阶段规划、里程碑、当前进度",
    "tech-debt.md": "活跃技术债务、优先级、解决状态",
    "quality.md": "质量维度、评估指标、改进计划",
    "security.md": "安全策略、威胁模型、已知风险",
    "reliability.md": "可靠性目标、故障检测、恢复策略",
    "frontend.md": "前端架构、组件体系、状态管理",
}

DOC_DIR_DESCRIPTIONS = {
    "adr": "架构决策记录（Context → Decision → Consequences）",
}


def get_doc_description(filename: str, docs_dir: Path) -> str:
    """获取文档用途描述：优先已知映射，其次从文件第一行标题推断"""
    if filename in DOC_DESCRIPTIONS:
        return DOC_DESCRIPTIONS[filename]

    filepath = docs_dir / filename
    if filepath.exists():
        with open(filepath) as f:
            first_line = f.readline().strip()
        if first_line.startswith("#"):
            return first_line.lstrip("#").strip()

    return ""


def generate_index(root: Path) -> str:
    """扫描 docs/*.md 和已知子目录，生成单表格索引"""
    docs_dir = root / "docs"
    if not docs_dir.exists():
        return ""

    md_files = sorted(f.name for f in docs_dir.glob("*.md"))
    if not md_files:
        return ""

    lines = ["## 项目文档\n"]
    lines.append("| 文档 | 用途 |")
    lines.append("|------|------|")
    for name in md_files:
        desc = get_doc_description(name, docs_dir)
        lines.append(f"| [docs/{name}](docs/{name}) | {desc} |")

    # 已知子目录（如 adr/）
    for dirname, desc in DOC_DIR_DESCRIPTIONS.items():
        subdir = docs_dir / dirname
        if subdir.is_dir():
            count = len(list(subdir.glob("*.md")))
            # 不计入模板文件
            actual = [f for f in subdir.glob("*.md") if "template" not in f.name]
            count = len(actual)
            if count > 0:
                lines.append(f"| [docs/{dirname}/](docs/{dirname}/) | {desc}（{count} 篇） |")

    return "\n".join(lines) + "\n"


def update_claude_md(root: Path, index_content: str, prefix: str = ""):
    """更新 CLAUDE.md 中的 ## 项目文档 节（直接替换，无 marker）

    prefix: 日志前缀（如 "  "），用于对齐输出
    """
    claude_md = root / "CLAUDE.md"
    section_marker = "## 项目文档"

    if claude_md.exists():
        content = claude_md.read_text()
        if section_marker in content:
            idx = content.index(section_marker)
            new_content = content[:idx] + index_content
            if new_content != content:
                claude_md.write_text(new_content)
                print(f"{prefix}已更新 CLAUDE.md 文档索引")
            else:
                print(f"{prefix}CLAUDE.md 索引无变化")
        else:
            claude_md.write_text(content.rstrip() + "\n\n" + index_content)
            print(f"{prefix}已追加文档索引到 CLAUDE.md")
    else:
        claude_md.write_text(f"# {root.name}\n\n{index_content}")
        print(f"{prefix}已创建 CLAUDE.md 并生成索引")
