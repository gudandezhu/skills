#!/usr/bin/env python3
"""doc-maintainer: 初始化项目扁平文档结构

Usage:
    python init_docs.py <project-root>

功能：
    1. 检测项目类型（Go/Python/Node/Rust/Java）
    2. 创建扁平 docs/ ��录（无子目录）
    3. 生成文档模板文件（小写命名，不覆盖已有文件）
    4. 在 CLAUDE.md 中生成单表格文档索引
"""

import json
import re
import sys
from pathlib import Path

# 将同目录加入 path 以导入公共模块
sys.path.insert(0, str(Path(__file__).parent))
from common import generate_index, update_claude_md

# ============================================================
# 扁平模板定义（小写文件名）
# ============================================================

CORE_TEMPLATES = {
    "docs/product.md": """\
# 产品定位

## 产品定义
- **是**：[一句话描述产品核心价值]
- **不是**：[明确排除的定位，避免泛化]

## 目标用户
| 用户类型 | 核心场景 | 关键需求 |
|----------|----------|----------|
| [类型 1] | [场景] | [需求] |

## 核心交互原则
1. [原则 1 — 例如"对话为核心交互，非向导式流程"]
2. [原则 2 — 例如"主动推送优于被动查看"]
3. [原则 3]

## 拒绝的模式
- [明确不采用的交互/功能模式，如"不做仪表盘"、"不做向导式引导"]
- [原因]

## 差异化
| 竞品/参考 | 我们的不同 |
|-----------|-----------|
| [竞品名] | [差异化点] |

## 品牌关键词
[3-5 个定义产品气质的关键词，如"简洁、专业、克制、高效"]
""",
    "docs/architecture.md": """\
# 架构文档

## 系统概览
{project_name} — {project_desc}

## 技术栈
| 层次 | 技术 | 版本 |
|------|------|------|
{tech_stack_rows}

## 模块结构
```
{module_tree}
```

## 数据流
[核心数据如何在系统中流动]
""",
    "docs/design.md": """\
# 设计上下文

## 1. 技术设计原则
1. [原则 1]
2. [原则 2]

## 2. 品牌语调
### 语调轴
| 维度 | 定位 | 说明 |
|------|------|------|
| 正式度 | [正式/中性/轻松] | [具体表现] |
| 创意度 | [克制/适中/大胆] | [具体表现] |
| 亲切度 | [专业/友善/热情] | [具体表现] |

### CTA 词汇
- 主按钮：[如"开始"、"确认"]
- 次按钮：[如"取消"、"返回"]
- 禁用：[如 emoji、感叹号、口语化表达]

### 文案反模式
- [禁止使用的表达，如"装饰性 emoji"]
- [禁止使用的表达，如"解锁你的潜能"类泛 SaaS 话术]

## 3. 视觉哲学
- [核心理念，如"中性色是舞台，强调色是演员"]
- [排版哲学，如"字重传递层级，而非字号"]
- [签名细节，如"可编辑字段旁显示状态徽章"]

## 4. 交互原则
- [核心交互模式，如"对话式指令，非表单填写"]
- [空状态约定]
- [警告模式，如"建议性而非阻断性"]
- [反馈时机，如"操作后即时反馈，不延迟"]

## 5. 显式反模式
我们**不是**以下风格：
- [反模式 1 — 如 neobrutalism]
- [反模式 2 — 如 glassmorphism]
- [反模式 3 — 如 maximalist]
- [反模式 4 — 如 playful]
- [反模式 5 — 如 AI-chatbot-glow]

## 6. 设计自检清单
每个新界面/组件应通过以下检查：
- [ ] 交互模式是否符合核心原则？
- [ ] 语调是否在品牌轴范围内？
- [ ] 视觉风格是否避免了所有反模式？
- [ ] 空状态/错误状态是否有明确约定？
- [ ] 是否使用了项目 UI 原语而非原始 HTML 元素？

## 7. 代码组织规范
### 命名规范
[变量、函数、文件的命名约定]

## 8. 错误处理策略
[错误处理的统一方式]

## 9. 测试策略
[测试层级和覆盖率要求]
""",
    "docs/roadmap.md": """\
# 项目计划

## 当前阶段
[当前所处的开发阶段]

## 路线图
| 阶段 | 目标 | 状态 |
|------|------|------|
| Phase 1 | [目标] | 规划中 |

## 里程碑
- [ ] **M1**: [里程碑描述]
""",
    "docs/security.md": """\
# 安全文档

## 安全策略
[整体安全方针]

## 认证与授权
当前状态：[待实现 / 已实现]

## 威胁模型
| 威胁 | 当前状态 | 应对措施 |
|------|----------|----------|

## 合规要求
暂无特定合规要求。
""",
    "docs/reliability.md": """\
# 可靠性文档

## 可靠性目标
- [目标 1]

## 故障检测
待建立。

## 故障恢复
| 故障场景 | 检测方式 | 恢复策略 |
|----------|----------|----------|

## 监控体系
待建立。
""",
    "docs/quality.md": """\
# 质量评分文档

## 质量标准
| 维度 | 权重 | 标准 | 当前状态 |
|------|------|------|----------|

## 评估指标
| 维度 | 指标 | 当前值 | 目标值 |
|------|------|--------|--------|

## 改进计划
- [ ] [改进项 1]
""",
    "docs/tech-debt.md": """\
# 技术债务跟踪

## 活跃债务
| 债务 | 影响 | 优先级 | 计划处理时间 |
|------|------|--------|-------------|

## 已解决债务
| 债务 | 解决方式 | 解决日期 |
|------|----------|----------|
""",
}

# 按项目类型可选创建的模板
OPTIONAL_TEMPLATES = {
    "frontend": {
        "docs/frontend.md": """\
# 前端文档

## 技术栈
| 技术 | 版本 | 用途 |
|------|------|------|
{frontend_tech_rows}

## 目录结构
```
[前端代码目录结构]
```

## 组件体系
待建立。

## 状态管理
待建立。
""",
    },
}

ADR_TEMPLATE = """\
# {title}

| 字段 | 值 |
|------|-----|
| 状态 | [提议中 / 已接受 / 已废弃 / 已替代] |
| 日期 | {date} |

## 上下文
[促使做出此决策的背景、约束和驱动力]

## 决策
[我们做出的具体决策]

## 后果
### 正面
- [好处 1]

### 负面
- [代价 1]

### 风险
- [风险 1]
"""

# ============================================================
# 项目类型检测
# ============================================================


def detect_project_info(root: Path) -> dict:
    """检测项目类型和基本信息"""
    info = {
        "name": root.name,
        "desc": "",
        "types": set(),
        "tech_stack": [],
        "has_frontend": False,
        "module_tree": "",
    }

    # 缓存文件内容，避免重复读取
    file_cache: dict[str, str | None] = {}

    def read_file(path: Path) -> str | None:
        key = str(path)
        if key not in file_cache:
            file_cache[key] = path.read_text() if path.exists() else None
        return file_cache[key]

    # Go
    go_mod = root / "go.mod"
    go_content = read_file(go_mod)
    if go_content is not None:
        info["types"].add("go")
        info["name"] = _extract_go_module(go_content) or info["name"]
        info["tech_stack"].append(("后端", "Go", _extract_go_version(go_content)))
        info["desc"] = "Go 后端项目"

    # Node.js / 前端
    pkg_json = root / "package.json"
    pkg_content = read_file(pkg_json)
    if pkg_content is not None:
        try:
            pkg = json.loads(pkg_content)
            info["types"].add("node")
            deps = {**pkg.get("dependencies", {}), **pkg.get("devDependencies", {})}
            if "next" in deps:
                info["tech_stack"].append(("前端框架", "Next.js", deps["next"]))
                info["has_frontend"] = True
            if "react" in deps:
                info["tech_stack"].append(("UI 库", "React", deps["react"]))
                info["has_frontend"] = True
            if "vue" in deps:
                info["tech_stack"].append(("前端框架", "Vue", deps["vue"]))
                info["has_frontend"] = True
            if "typescript" in deps:
                info["tech_stack"].append(("语言", "TypeScript", deps["typescript"]))
        except (json.JSONDecodeError, AttributeError):
            pass

    # Python
    pyproject = root / "pyproject.toml"
    requirements = root / "requirements.txt"
    if pyproject.exists() or requirements.exists():
        info["types"].add("python")
        version = _extract_python_version(pyproject)
        info["tech_stack"].append(("后端", "Python", version))
        if pyproject.exists():
            info["name"] = _extract_name_toml(pyproject) or info["name"]

    # Rust
    cargo = root / "Cargo.toml"
    if cargo.exists():
        info["types"].add("rust")
        info["tech_stack"].append(("后端", "Rust", ""))
        info["name"] = _extract_name_toml(cargo) or info["name"]

    # Java
    pom = root / "pom.xml"
    gradle = root / "build.gradle"
    if pom.exists() or gradle.exists():
        info["types"].add("java")
        info["tech_stack"].append(("后端", "Java", ""))

    # Web 目录检测前端
    for web_dir in ["web", "frontend", "client", "app"]:
        if (root / web_dir).is_dir():
            info["has_frontend"] = True
            break

    # 生成简化模块树
    info["module_tree"] = _generate_module_tree(root)

    return info


def _extract_go_module(content: str) -> str:
    m = re.search(r"^module\s+(\S+)", content, re.MULTILINE)
    return m.group(1).split("/")[-1] if m else ""


def _extract_go_version(content: str) -> str:
    m = re.search(r"go\s+(\d+\.\d+)", content)
    return m.group(1) if m else ""


def _extract_python_version(pyproject: Path) -> str:
    content = pyproject.read_text()
    m = re.search(r'requires-python\s*=\s*"(.+?)"', content)
    return m.group(1) if m else ""


def _extract_name_toml(path: Path) -> str:
    """从 pyproject.toml / Cargo.toml 提取 name 字段"""
    content = path.read_text()
    m = re.search(r'name\s*=\s*"(.+?)"', content)
    return m.group(1) if m else ""


def _generate_module_tree(root: Path, max_depth: int = 2) -> str:
    """生成简化的项目目录树"""
    lines = []
    skip = {
        ".git", "node_modules", "__pycache__", ".next",
        "dist", "build", "target", "vendor", ".claude",
    }

    def walk(path: Path, prefix: str = "", depth: int = 0):
        if depth > max_depth:
            return
        try:
            entries = sorted(path.iterdir(), key=lambda p: (not p.is_dir(), p.name))
        except PermissionError:
            return
        for entry in entries:
            if entry.name.startswith(".") or entry.name in skip:
                continue
            if entry.is_dir():
                lines.append(f"{prefix}{entry.name}/")
                walk(entry, prefix + "  ", depth + 1)
            else:
                lines.append(f"{prefix}{entry.name}")

    walk(root)
    return "\n".join(lines[:30])


# ============================================================
# 文档生成
# ============================================================


def write_template(root: Path, rel_path: str, content: str) -> bool:
    """写入模板文件，不覆盖已有文件。返回是否创建了新文件。"""
    target = root / rel_path
    if target.exists():
        print(f"  跳过 (已存在): {rel_path}")
        return False
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content)
    print(f"  创建: {rel_path}")
    return True


def generate_templates(root: Path, info: dict) -> list[str]:
    """根据项目类型生成模板文件，返回创建的文件列表"""
    created = []

    tech_rows = "\n".join(
        f"| {cat} | {tech} | {ver} |" for cat, tech, ver in info["tech_stack"]
    ) or "| - | - | - |"

    for rel_path, template in CORE_TEMPLATES.items():
        content = template.format(
            project_name=info["name"],
            project_desc=info["desc"] or "项目描述待填写",
            tech_stack_rows=tech_rows,
            module_tree=info["module_tree"],
        )
        if write_template(root, rel_path, content):
            created.append(rel_path)

    if info["has_frontend"]:
        for rel_path, template in OPTIONAL_TEMPLATES["frontend"].items():
            frontend_rows = "\n".join(
                f"| {cat} | {tech} | {ver} |"
                for cat, tech, ver in info["tech_stack"]
                if cat in ("前端框架", "UI 库", "语言")
            ) or "| - | - | - |"
            content = template.format(frontend_tech_rows=frontend_rows)
            if write_template(root, rel_path, content):
                created.append(rel_path)

    # 初始化 ADR 目录和模板
    adr_dir = root / "docs" / "adr"
    adr_template = adr_dir / "000-template.md"
    if not adr_dir.exists():
        adr_dir.mkdir(parents=True, exist_ok=True)
        print(f"  创建: docs/adr/")
    if not adr_template.exists():
        from datetime import date
        adr_template.write_text(
            ADR_TEMPLATE.format(title="ADR 模板", date=date.today().isoformat())
        )
        print(f"  创建: docs/adr/000-template.md")
        created.append("docs/adr/000-template.md")

    return created


# ============================================================
# 主流程
# ============================================================


def main():
    if len(sys.argv) < 2:
        print(f"用法: python {sys.argv[0]} <project-root>")
        sys.exit(1)

    root = Path(sys.argv[1]).resolve()
    if not root.is_dir():
        print(f"错误: {root} 不是目录")
        sys.exit(1)

    print(f"=== doc-maintainer: 初始化 {root.name} ===\n")

    # Step 1: 检测项目类型
    info = detect_project_info(root)
    print(f"项目类型: {', '.join(info['types']) or '未知'}")
    print(f"技术栈: {', '.join(t[1] for t in info['tech_stack']) or '未检测到'}")
    print(f"前端: {'是' if info['has_frontend'] else '否'}")
    print()

    # Step 2: 生成模板文件（扁平，不建子目录）
    print("--- 生成模板文件 ---")
    created = generate_templates(root, info)
    if not created:
        print("  所有模板文件已存在，无需创建")
    print()

    # Step 3: 生成 CLAUDE.md 索引
    print("--- 生成文档索引 ---")
    index_content = generate_index(root)
    if index_content:
        update_claude_md(root, index_content, prefix="  ")
    print()

    print("=== 初始化完成 ===")
    print("提示: 模板文件内容为骨架，需要 AI 根据实际代码填充具体内容。")


if __name__ == "__main__":
    main()
