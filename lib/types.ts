// One schema for every tool in the hub, whether a student built it or it is an
// outside product. Real tools can replace the sample ones without code changes.

export const FUNCTIONS = {
  "sec-filings": "SEC filing analysis",
  "financial-statements": "Financial statement analysis",
  "company-profile": "Company research",
  "dcf-valuation": "DCF valuation",
  "comparable-companies": "Comparable-company analysis",
  "competitive-landscape": "Competitive landscape",
  "industry-research": "Industry and market research",
  "earnings-calls": "Earnings call analysis",
  "news-analysis": "Financial news analysis",
  "risk-analysis": "Risk identification",
  "thesis-development": "Investment thesis development",
  "memo-drafting": "Investment memo drafting",
  "pitch-generation": "Stock pitch generation",
  "market-data": "Market and price data",
  "macro-data": "Macroeconomic data",
  "document-qa": "Question answering over documents",
  "general-assistant": "General-purpose AI assistant",
} as const;

export type FunctionKey = keyof typeof FUNCTIONS;
export const FUNCTION_KEYS = Object.keys(FUNCTIONS) as FunctionKey[];

export const CATEGORIES = [
  "Filings and financials",
  "Valuation",
  "Competitive and market research",
  "Earnings and news",
  "Thesis and pitch",
  "Data sources",
  "General AI assistants",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type Origin = "internal" | "external";

/** How a profile's text was produced. Shown in the UI so nothing simulated is passed off as AI. */
export type ProfileSource = "sample" | "ai-live" | "rule-based" | "manual";

export interface ToolProfile {
  name: string;
  description: string;
  category: Category;
  functions: FunctionKey[];
  tags: string[];
  capabilities: string[];
  useCases: string[];
  inputs: string[];
  outputs: string[];
  limitations: string[];
}

export interface Tool extends ToolProfile {
  id: string;
  origin: Origin;
  /** Student developer for internal tools, provider for external ones. */
  developer: string;
  developerNote?: string;
  url?: string;
  /** Neutral note on how to get access. No pricing claims for external tools. */
  access: string;
  example?: { input: string; output: string };
  createdAt: string;
  profileSource: ProfileSource;
  /** True for the preloaded sample ecosystem. */
  sample: boolean;
}

export type AiMode = "live" | "demo";

export interface Comparison {
  toolIds: string[];
  summary: string;
  overlapping: string[];
  distinguishing: { toolId: string; points: string[] }[];
  /** "live" = written by the LLM. "demo" = structured comparison, no LLM. */
  mode: AiMode;
}

export interface SimilarMatch {
  toolId: string;
  score: number;
  sharedFunctions: FunctionKey[];
}

export interface WorkflowToolPick {
  toolId: string;
  role: "recommended" | "alternative";
  rationale: string;
}

export interface WorkflowStep {
  title: string;
  subtask: string;
  tools: WorkflowToolPick[];
  inputs: string[];
  outputs: string[];
  handoff: string;
  limitations: string[];
}

export interface WorkflowPlan {
  objective: string;
  steps: WorkflowStep[];
  gaps: string[];
  mode: AiMode;
}
