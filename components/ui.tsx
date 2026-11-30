import Link from "next/link";
import { FUNCTIONS, type AiMode, type FunctionKey, type Origin, type ProfileSource, type Tool } from "@/lib/types";

export function PageHeader({ title, lead, children }: { title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-[62ch]">
        <h1 className="text-[34px] sm:text-[40px]">{title}</h1>
        {lead && <p className="mt-2 text-[16px] text-mute">{lead}</p>}
      </div>
      {children}
    </header>
  );
}

export function OriginBadge({ origin }: { origin: Origin }) {
  return origin === "internal" ? (
    <span className="inline-flex items-center rounded-full bg-ink px-2.5 py-0.5 text-[12px] font-semibold text-white">
      Member-built
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full border border-ink/35 px-2.5 py-0.5 text-[12px] font-semibold text-ink">
      External
    </span>
  );
}

export function FunctionChip({ fn }: { fn: FunctionKey }) {
  return (
    <span className="inline-flex rounded-md bg-sky-50 px-2 py-0.5 text-[12.5px] font-medium text-sky">
      {FUNCTIONS[fn] ?? fn}
    </span>
  );
}

/** States plainly whether an output came from the LLM or from rules. */
export function ModeLabel({ mode, live, demo }: { mode: AiMode; live: string; demo: string }) {
  return mode === "live" ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-live-50 px-2.5 py-1 text-[12.5px] font-semibold text-live">
      <span className="h-1.5 w-1.5 rounded-full bg-live" />
      {live}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-dawn/60 bg-sim-50 px-2.5 py-1 text-[12.5px] font-semibold text-sim">
      <span className="h-1.5 w-1.5 rounded-full bg-dawn" />
      {demo}
    </span>
  );
}

export function sourceText(source: ProfileSource): string {
  switch (source) {
    case "sample":
      return "Sample profile written for this demo";
    case "ai-live":
      return "Profile drafted by AI and reviewed by the developer";
    case "rule-based":
      return "Profile drafted by rules in Demo Mode (no LLM) and reviewed by the developer";
    default:
      return "Profile written by the developer";
  }
}

export function ToolCard({ tool, action }: { tool: Tool; action?: React.ReactNode }) {
  return (
    <div className="group relative flex h-full flex-col rounded-2xl border border-line bg-white p-5 transition-colors hover:border-ink/40">
      <div className="flex items-start justify-between gap-3">
        <h3 className="display text-[21px] leading-tight">
          {/* The link stretches over the whole card; the action sits above it. */}
          <Link
            href={`/tools/${tool.id}`}
            className="after:absolute after:inset-0 after:rounded-2xl group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4"
          >
            {tool.name}
          </Link>
        </h3>
        <OriginBadge origin={tool.origin} />
      </div>
      <p className="mt-1 text-[13px] text-mute">
        {tool.category}, by {tool.developer}
      </p>
      <p className="mt-3 line-clamp-3 text-[14.5px] text-[#2a3555]">{tool.description}</p>
      <div className="mt-auto flex items-end justify-between gap-3 pt-4">
        <div className="flex flex-wrap gap-1.5">
          {tool.functions.slice(0, 3).map((f) => (
            <FunctionChip key={f} fn={f} />
          ))}
        </div>
        {action && <div className="relative z-10 shrink-0">{action}</div>}
      </div>
    </div>
  );
}

export function ErrorNote({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="rounded-xl border border-warn/30 bg-warn-50 px-4 py-3 text-[14px] text-warn">
      {children}
    </p>
  );
}

export function Loading({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="flex items-center gap-2.5 text-[14.5px] text-mute">
      <span className="flex gap-1" aria-hidden="true">
        <span className="loading-dot h-1.5 w-1.5 rounded-full bg-sky" />
        <span className="loading-dot h-1.5 w-1.5 rounded-full bg-sky [animation-delay:0.2s]" />
        <span className="loading-dot h-1.5 w-1.5 rounded-full bg-sky [animation-delay:0.4s]" />
      </span>
      {children}
    </p>
  );
}
