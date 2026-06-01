import { query } from "@anthropic-ai/claude-agent-sdk";
import { DEFAULT_MODEL } from "./config.js";

/** 构建query options，model为空时不传 */
export function buildOptions(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  const base: Record<string, unknown> = {
    maxTurns: 100,
    permissionMode: "bypassPermissions",
    allowDangerouslySkipPermissions: true,
  };
  if (DEFAULT_MODEL) {
    base.model = DEFAULT_MODEL;
  }
  return { ...base, ...overrides };
}

/** 运行单次query，捕获assistant文本作为fallback */
export async function runQuery(prompt: string, options?: Record<string, unknown>): Promise<string> {
  let text = "";

  for await (const message of query({ prompt, options: buildOptions(options) })) {
    if (message.type === "result") {
      // SDKResultSuccess has .result, SDKResultError has .errors
      if ("result" in message) {
        text = message.result as string;
      }
    } else if (message.type === "assistant") {
      // 提取assistant消息中的文本内容
      const msg = message as { message?: { content?: Array<{ type: string; text?: string }> } };
      const blocks = msg.message?.content ?? [];
      const textParts = blocks
        .filter((b): b is { type: "text"; text: string } => b.type === "text" && typeof b.text === "string")
        .map(b => b.text);
      if (textParts.length > 0) {
        text = textParts.join("\n");
      }
    }
  }

  return text;
}
