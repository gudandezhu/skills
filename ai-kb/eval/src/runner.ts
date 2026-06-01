import type { EvalCase } from "./types.js";
import { runQuery } from "./sdk.js";

export interface RunResult {
  bareResponse: string;
  withKnowledgeResponse: string;
}

/** 对单个case跑裸模型和带知识模型 */
export async function runEvalCase(
  evalCase: EvalCase,
  knowledgeContent: string,
): Promise<RunResult> {
  const [bareResponse, withKnowledgeResponse] = await Promise.all([
    runQuery(evalCase.prompt),
    runQuery(evalCase.prompt, {
      systemPrompt: `The following is relevant knowledge you should apply:\n\n${knowledgeContent}`,
    }),
  ]);

  return { bareResponse, withKnowledgeResponse };
}
