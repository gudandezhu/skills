import { startup } from "@anthropic-ai/claude-agent-sdk";
import { loadKnowledgeItems, generateEvalCase } from "./case-generator.js";
import { runEvalCase } from "./runner.js";
import { judgeResponse, computeVerdict } from "./judge.js";
import { generateReport } from "./report.js";
import type { EvalResult, EvalReport, Verdict } from "./types.js";

async function main() {
  const args = process.argv.slice(2);
  const filterId = args.includes("--knowledge")
    ? args[args.indexOf("--knowledge") + 1]
    : undefined;

  console.log("🔥 预热SDK...");
  await startup();

  console.log(`📚 加载知识文件${filterId ? ` (filter: ${filterId})` : ""}...`);
  const items = loadKnowledgeItems(filterId);
  console.log(`   找到 ${items.length} 条知识\n`);

  const results: EvalResult[] = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    console.log(`[${i + 1}/${items.length}] 处理 #${item.id} ${item.title}`);

    // Step 1: 生成eval case
    console.log("  📝 生成测试用例...");
    const evalCase = await generateEvalCase(item);
    console.log(`     prompt: ${evalCase.prompt.slice(0, 60)}...`);
    console.log(`     criteria: ${evalCase.criteria.length} 项`);

    // Step 2: 跑裸模型和带知识模型
    console.log("  🏃 运行对比测试...");
    const { bareResponse, withKnowledgeResponse } = await runEvalCase(evalCase, item.content);
    console.log(`     裸模型: ${bareResponse.length} chars`);
    console.log(`     带知识: ${withKnowledgeResponse.length} chars`);

    // Step 3: Judge评分
    console.log("  ⚖️  评分...");
    const [bareJudged, withKnowledgeJudged] = await Promise.all([
      judgeResponse(evalCase, bareResponse),
      judgeResponse(evalCase, withKnowledgeResponse),
    ]);

    const verdict = computeVerdict(bareJudged.totalScore, withKnowledgeJudged.totalScore);
    const lift = withKnowledgeJudged.totalScore - bareJudged.totalScore;

    console.log(`     裸: ${bareJudged.totalScore.toFixed(1)} | 带知识: ${withKnowledgeJudged.totalScore.toFixed(1)} | lift: +${lift.toFixed(1)}`);
    console.log(`     → ${verdict}\n`);

    results.push({
      id: item.id,
      title: item.title,
      evalCase,
      bareResponse,
      withKnowledgeResponse,
      bareScores: bareJudged.scores,
      bareTotal: bareJudged.totalScore,
      withKnowledgeScores: withKnowledgeJudged.scores,
      withKnowledgeTotal: withKnowledgeJudged.totalScore,
      knowledgeLift: lift,
      verdict,
      bareAnalysis: bareJudged.analysis,
      withKnowledgeAnalysis: withKnowledgeJudged.analysis,
    });
  }

  // Step 4: 生成报告
  const summary = { REDUNDANT: 0, LIKELY_REDUNDANT: 0, STILL_USEFUL: 0, NEEDED: 0 } as Record<Verdict, number>;
  for (const r of results) summary[r.verdict]++;

  const today = new Date().toISOString().split("T")[0];
  const report: EvalReport = {
    runDate: today,
    model: process.env.ANTHROPIC_DEFAULT_SONNET_MODEL ?? "default",
    totalCases: results.length,
    summary,
    results,
  };

  const { jsonPath, mdPath } = generateReport(report);
  console.log("📊 报告生成完毕:");
  console.log(`   JSON: ${jsonPath}`);
  console.log(`   Markdown: ${mdPath}`);
  console.log("\n📋 总览:");
  for (const [v, count] of Object.entries(summary)) {
    if (count > 0) console.log(`   ${v}: ${count}`);
  }
}

main().catch(err => {
  console.error("❌ Eval failed:", err);
  process.exit(1);
});
