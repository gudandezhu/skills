import fs from "node:fs";
import path from "node:path";
import type { EvalReport, EvalResult, Verdict } from "./types.js";
import { RESULTS_DIR } from "./config.js";

const VERDICT_LABEL: Record<Verdict, string> = {
  REDUNDANT: "可删除",
  LIKELY_REDUNDANT: "建议审查",
  STILL_USEFUL: "保留",
  NEEDED: "必须保留",
};

const VERDICT_EMOJI: Record<Verdict, string> = {
  REDUNDANT: "🗑️",
  LIKELY_REDUNDANT: "⚠️",
  STILL_USEFUL: "✅",
  NEEDED: "🔒",
};

/** 生成JSON和Markdown报告 */
export function generateReport(report: EvalReport): { jsonPath: string; mdPath: string } {
  fs.mkdirSync(RESULTS_DIR, { recursive: true });

  const jsonPath = path.join(RESULTS_DIR, `eval-${report.runDate}.json`);
  const mdPath = path.join(RESULTS_DIR, `eval-${report.runDate}.md`);

  // JSON报告
  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2), "utf-8");

  // Markdown报告
  const md = buildMarkdown(report);
  fs.writeFileSync(mdPath, md, "utf-8");

  return { jsonPath, mdPath };
}

function buildMarkdown(report: EvalReport): string {
  const lines: string[] = [
    `# AI知识库 Eval Report — ${report.runDate}`,
    "",
    `模型: \`${report.model}\` | 总计: ${report.totalCases} 条`,
    "",
    "## 总览",
    "",
    "| Verdict | # | IDs |",
    "|---------|---|-----|",
  ];

  const verdicts: Verdict[] = ["REDUNDANT", "LIKELY_REDUNDANT", "STILL_USEFUL", "NEEDED"];
  for (const v of verdicts) {
    const items = report.results.filter(r => r.verdict === v);
    if (items.length === 0) continue;
    lines.push(
      `| ${VERDICT_EMOJI[v]} ${v} (${VERDICT_LABEL[v]}) | ${items.length} | ${items.map(i => i.id).join(", ")} |`
    );
  }

  lines.push("", "## 分数总表", "");
  lines.push("| ID | 标题 | 裸模型 | 带知识 | Lift | Verdict |");
  lines.push("|----|------|--------|--------|------|---------|");

  for (const r of report.results) {
    lines.push(
      `| ${r.id} | ${r.title} | ${r.bareTotal.toFixed(1)} | ${r.withKnowledgeTotal.toFixed(1)} | +${r.knowledgeLift.toFixed(1)} | ${VERDICT_EMOJI[r.verdict]} ${VERDICT_LABEL[r.verdict]} |`
    );
  }

  lines.push("", "## 详情", "");

  for (const r of report.results) {
    lines.push(`### ${VERDICT_EMOJI[r.verdict]} ${r.id} — ${r.title}`);
    lines.push("");
    lines.push(`**Verdict**: ${r.verdict} (${VERDICT_LABEL[r.verdict]})`);
    lines.push(`**Bare**: ${r.bareTotal.toFixed(1)} → **With knowledge**: ${r.withKnowledgeTotal.toFixed(1)} (Lift: +${r.knowledgeLift.toFixed(1)})`);
    lines.push("");
    lines.push(`**测试场景**: ${r.evalCase.prompt.slice(0, 100)}...`);
    lines.push("");

    lines.push("**裸模型评分**:");
    for (const s of r.bareScores) {
      lines.push(`- ${s.name}: ${s.score}/10 — ${s.reasoning}`);
    }
    lines.push(`- 总评: ${r.bareAnalysis}`);
    lines.push("");

    lines.push("**带知识模型评分**:");
    for (const s of r.withKnowledgeScores) {
      lines.push(`- ${s.name}: ${s.score}/10 — ${s.reasoning}`);
    }
    lines.push(`- 总评: ${r.withKnowledgeAnalysis}`);
    lines.push("");
    lines.push("---");
    lines.push("");
  }

  return lines.join("\n");
}
