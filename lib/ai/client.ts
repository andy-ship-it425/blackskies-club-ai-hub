import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import type { AiMode } from "../types";

// The only place the LLM is called. Runs on the server; the API key is read
// from the environment and never sent to the browser.

export const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";

export function aiMode(): AiMode {
  return process.env.ANTHROPIC_API_KEY ? "live" : "demo";
}

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!client) client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, maxRetries: 1, timeout: 55_000 });
  return client;
}

export class AiError extends Error {}

/**
 * Asks the model for one structured result. The model is told to answer by
 * calling a tool whose input schema is derived from `schema`, and the result is
 * validated with the same schema before anything is returned. One retry on a
 * malformed or missing answer.
 */
export async function structured<T>(opts: {
  system: string;
  prompt: string;
  name: string;
  description: string;
  schema: z.ZodType<T>;
  maxTokens?: number;
}): Promise<T> {
  if (aiMode() !== "live") throw new AiError("No API key is configured.");
  const jsonSchema = z.toJSONSchema(opts.schema) as Record<string, unknown>;
  delete jsonSchema.$schema;

  let lastProblem = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    let response;
    try {
      response = await getClient().messages.create({
        model: MODEL,
        max_tokens: opts.maxTokens ?? 4000,
        system: `${opts.system}\n\nRespond only by calling the ${opts.name} tool, exactly once. Do not answer in plain text.`,
        tools: [
          {
            name: opts.name,
            description: opts.description,
            input_schema: jsonSchema as Anthropic.Tool.InputSchema,
          },
        ],
        // Current models reject a forced tool choice, so the tool is offered and the
        // instructions require it. A plain-text JSON answer is accepted as a fallback below.
        tool_choice: { type: "auto" },
        messages: [
          {
            role: "user",
            content: lastProblem
              ? `${opts.prompt}\n\nYour previous answer was rejected: ${lastProblem}\nAnswer again and follow the schema exactly.`
              : opts.prompt,
          },
        ],
      });
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (status === 401) throw new AiError("The API key was rejected. Check ANTHROPIC_API_KEY.");
      if (status === 404) throw new AiError(`The model "${MODEL}" was not found. Check ANTHROPIC_MODEL.`);
      if (status === 429) throw new AiError("The AI service is rate limited. Try again in a minute.");
      // Log the full error on the server and show the service's own reason, so problems can be diagnosed.
      console.error("[ai] request failed:", err);
      const detail = err instanceof Error ? err.message.replace(/sk-ant-[\w-]+/g, "[key]").slice(0, 300) : "";
      if (status) throw new AiError(`The AI service returned an error (${status}). ${detail}`);
      throw new AiError(`The AI service could not be reached. ${detail}`);
    }

    const block = response.content.find((b) => b.type === "tool_use");
    let candidate: unknown;
    if (block && block.type === "tool_use") {
      candidate = block.input;
    } else {
      const text = response.content.map((b) => (b.type === "text" ? b.text : "")).join("");
      const start = text.indexOf("{");
      const end = text.lastIndexOf("}");
      try {
        candidate = start >= 0 && end > start ? JSON.parse(text.slice(start, end + 1)) : undefined;
      } catch {
        candidate = undefined;
      }
    }
    if (candidate === undefined) {
      lastProblem = `you did not call the ${opts.name} tool`;
      continue;
    }
    if (response.stop_reason === "max_tokens") {
      lastProblem = "the answer was cut off; be more concise";
      continue;
    }
    const parsed = opts.schema.safeParse(candidate);
    if (parsed.success) return parsed.data;
    lastProblem = parsed.error.issues
      .slice(0, 5)
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
  }
  throw new AiError("The AI returned a result that failed validation. Try again.");
}
