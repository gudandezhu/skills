import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** 知识库根目录 */
export const KB_ROOT = path.resolve(__dirname, "..", "..");

/** 知识文件目录 */
export const KNOWLEDGE_DIR = path.join(KB_ROOT, "knowledge");

/** 结果输出目录 */
export const RESULTS_DIR = path.join(__dirname, "..", "results");

/** 默认模型（空=用环境变量默认值） */
export const DEFAULT_MODEL = "";

/** 判定阈值 */
export const THRESHOLDS = {
  redundant: 8.0,       // bareScore >= 此值 → REDUNDANT
  likelyRedundant: 6.0, // bareScore >= 此值且lift < 1.5 → LIKELY_REDUNDANT
  liftMeaningful: 1.5,  // knowledgeLift >= 此值 → lift有意义
} as const;
