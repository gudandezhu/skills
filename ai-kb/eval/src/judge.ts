import type { EvalCase, CriterionScore, Verdict } from "./types.js";
import { THRESHOLDS } from "./config.js";
import { runQuery } from "./sdk.js";

export interface JudgeResult {
  scores: CriterionScore[];
  totalScore: number;
  analysis: string;
}

/** 用LLM-as-judge对单次响应评分 */
export async function judgeResponse(
  evalCase: EvalCase,
  response: string,
): Promise<JudgeResult> {
  const criteriaText = evalCase.criteria
    .map(c => `- ${c.name} (weight=${c.weight}): ${c.description}`)
    .join("\n");

  const prompt = `You are a strict evaluator judging an AI assistant's response.

SCENARIO PROMPT given to the assistant:
${evalCase.prompt}

EVALUATION CRITERIA:
${criteriaText}

EXPECTED SIGNALS (these should appear in a good response):
${evalCase.signals.map(s => `- "${s}"`).join("\n")}

ANTI-PATTERNS (these should NOT appear):
${evalCase.antiPatterns.map(a => `- "${a}"`).join("\n")}

ASSISTANT'S RESPONSE:
${response}

---

Score each criterion 1-10. Be STRICT:
- 9-10: Excellent, thoroughly addresses the criterion
- 7-8: Good, adequately addresses but could be better
- 5-6: Partial, addresses some aspects but misses others
- 3-4: Poor, mostly misses the point
- 1-2: Completely wrong direction

You MUST respond with ONLY valid JSON (no markdown fences):
{
  "scores": [
    {"name": "criterion_name", "score": 1-10, "reasoning": "why this score"}
  ],
  "analysis": "2-3 sentence overall analysis",
  "totalScore": <weighted average rounded to 1 decimal>
}`;

  const result = await runQuery(prompt);

  const jsonStr = result.replace(/^```json?\n?/, "").replace(/\n?```$/, "").trim();
  const parsed = JSON.parse(jsonStr);

  return {
    scores: parsed.scores,
    totalScore: parsed.totalScore,
    analysis: parsed.analysis,
  };
}

/** 根据裸模型分和带知识分计算verdict */
export function computeVerdict(bareTotal: number, withKnowledgeTotal: number): Verdict {
  const lift = withKnowledgeTotal - bareTotal;

  if (bareTotal >= THRESHOLDS.redundant) return "REDUNDANT";
  if (bareTotal >= THRESHOLDS.likelyRedundant && lift < THRESHOLDS.liftMeaningful) return "LIKELY_REDUNDANT";
  if (bareTotal >= THRESHOLDS.likelyRedundant) return "STILL_USEFUL";
  return "NEEDED";
}
