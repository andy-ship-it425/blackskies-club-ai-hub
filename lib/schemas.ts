import { z } from "zod";
import { CATEGORIES, FUNCTION_KEYS } from "./types";

const line = z.string().trim().min(1).max(400);
const list = (max: number) => z.array(line).max(max);

/** What the LLM must return when documenting a submitted tool. */
export const ProfileSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(700),
  category: z.enum(CATEGORIES),
  functions: z.array(z.enum(FUNCTION_KEYS as [string, ...string[]])).min(1).max(5),
  tags: z.array(z.string().trim().min(1).max(40)).max(8),
  capabilities: list(8),
  useCases: list(6),
  inputs: list(6),
  outputs: list(6),
  limitations: list(6),
});

/** What a student publishes after reviewing the draft. */
export const PublishSchema = ProfileSchema.extend({
  developer: z.string().trim().min(1).max(80),
  url: z.string().trim().max(300).optional().or(z.literal("")),
  access: z.string().trim().max(200).optional().or(z.literal("")),
  profileSource: z.enum(["ai-live", "rule-based", "manual"]),
});

export const ComparisonSchema = z.object({
  summary: z.string().trim().min(1).max(600),
  overlapping: list(6),
  distinguishing: z
    .array(z.object({ toolId: z.string(), points: list(4) }))
    .max(6),
});

export const WorkflowSchema = z.object({
  objective: z.string().trim().min(1).max(400),
  steps: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(80),
        subtask: z.string().trim().min(1).max(400),
        tools: z
          .array(
            z.object({
              toolId: z.string(),
              role: z.enum(["recommended", "alternative"]),
              rationale: z.string().trim().min(1).max(500),
            }),
          )
          .max(4),
        inputs: list(5),
        outputs: list(5),
        handoff: z.string().trim().max(500),
        limitations: list(4),
      }),
    )
    .min(1)
    .max(8),
  gaps: list(5),
});
