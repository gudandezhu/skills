/** 知识文件解析后的结��� */
export interface KnowledgeItem {
  id: string;
  title: string;
  tags: string[];
  created: string;
  content: string; // 完整markdown内容（含frontmatter后的正文）
}

/** 自动生成的测试用例 */
export interface EvalCase {
  id: string;
  title: string;
  prompt: string;
  criteria: Array<{
    name: string;
    description: string;
    weight: number;
  }>;
  signals: string[];
  antiPatterns: string[];
}

/** 单次judge评分 */
export interface CriterionScore {
  name: string;
  score: number; // 1-10
  reasoning: string;
}

/** 单条知识的完整eval结果 */
export interface EvalResult {
  id: string;
  title: string;
  evalCase: EvalCase;
  bareResponse: string;
  withKnowledgeResponse: string;
  bareScores: CriterionScore[];
  bareTotal: number;
  withKnowledgeScores: CriterionScore[];
  withKnowledgeTotal: number;
  knowledgeLift: number;
  verdict: Verdict;
  bareAnalysis: string;
  withKnowledgeAnalysis: string;
}

export type Verdict =
  | "REDUNDANT"         // 可删除
  | "LIKELY_REDUNDANT"  // 建议审查
  | "STILL_USEFUL"      // 保留
  | "NEEDED";           // 必须保留

/** 完整eval报告 */
export interface EvalReport {
  runDate: string;
  model: string;
  totalCases: number;
  summary: Record<Verdict, number>;
  results: EvalResult[];
}
