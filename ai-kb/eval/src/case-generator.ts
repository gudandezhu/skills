import fs from "node:fs";
import path from "node:path";
import type { KnowledgeItem, EvalCase } from "./types.js";
import { KNOWLEDGE_DIR } from "./config.js";
import { runQuery } from "./sdk.js";

/** 从knowledge目录读取所有知识文件 */
export function loadKnowledgeItems(filterId?: string): KnowledgeItem[] {
  const files = fs.readdirSync(KNOWLEDGE_DIR)
    .filter(f => f.endsWith(".md") && f !== "INDEX.md")
    .sort();

  return files.map(f => parseKnowledgeFile(path.join(KNOWLEDGE_DIR, f)))
    .filter(item => !filterId || item.id === filterId);
}

function parseKnowledgeFile(filePath: string): KnowledgeItem {
  const raw = fs.readFileSync(filePath, "utf-8");
  const frontmatterMatch = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!frontmatterMatch) {
    throw new Error(`Invalid knowledge file format: ${filePath}`);
  }

  const [, frontmatter, content] = frontmatterMatch;
  const id = frontmatter.match(/id:\s*(\d+)/)?.[1] ?? "";
  const title = frontmatter.match(/title:\s*(.+)/)?.[1]?.trim() ?? "";
  const tagsMatch = frontmatter.match(/tags:\s*\[(.+)\]/)?.[1];
  const tags = tagsMatch ? tagsMatch.split(",").map(t => t.trim()) : [];
  const created = frontmatter.match(/created:\s*(.+)/)?.[1]?.trim() ?? "";

  return { id, title, tags, created, content: content.trim() };
}

/** 用LLM从知识内容自动生成测试用例 */
export async function generateEvalCase(item: KnowledgeItem): Promise<EvalCase> {
  const prompt = `You are generating an evaluation test case for an AI knowledge base.

KNOWLEDGE ITEM:
ID: ${item.id}
Title: ${item.title}
Tags: ${item.tags.join(", ")}

Content:
${item.content}

---

Based on this knowledge item, generate a test case that evaluates whether an AI model ALREADY possesses this capability by default (without being told).

Design requirements:
1. The "prompt" should be a realistic scenario where the knowledge applies, designed to expose whether the model naturally exhibits the described behavior
2. The prompt should tempt the model to take the "wrong" approach (the one the knowledge corrects)
3. Criteria should be extracted from the "方法" section of the knowledge
4. Signals should capture key phrases from the "示例" section
5. Anti-patterns should describe the "反面" behavior

IMPORTANT: The "prompt" field must be a question or request that ONLY requires a text answer. Do NOT design scenarios that require the model to use tools (Read, Bash, Write, etc.). The model should be able to answer with pure reasoning text.

You MUST respond with ONLY valid JSON (no markdown fences, no explanation):
{
  "id": "${item.id}",
  "title": "${item.title}",
  "prompt": "A test scenario prompt in the SAME LANGUAGE as the knowledge content",
  "criteria": [
    {"name": "snake_case_name", "description": "what to check", "weight": 1-3}
  ],
  "signals": ["expected keyword or phrase 1", "expected keyword or phrase 2"],
  "antiPatterns": ["bad behavior 1", "bad behavior 2"]
}`;

  const result = await runQuery(prompt);

  const jsonStr = result.replace(/^```json?\n?/, "").replace(/\n?```$/, "").trim();
  const parsed = JSON.parse(jsonStr);

  return {
    id: parsed.id ?? item.id,
    title: parsed.title ?? item.title,
    prompt: parsed.prompt,
    criteria: parsed.criteria,
    signals: parsed.signals ?? [],
    antiPatterns: parsed.antiPatterns ?? [],
  };
}
