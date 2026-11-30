"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, Waypoints, X } from "lucide-react";
import type { AiMode, Tool, WorkflowPlan } from "@/lib/types";
import { ErrorNote, FunctionChip, Loading, ModeLabel, OriginBadge } from "./ui";

const EXAMPLES = [
  "I want to analyze NVIDIA's financial performance, identify competitors, build a valuation, and prepare an investment pitch.",
  "Summarize the latest earnings call for a company we cover and check how guidance has changed over the year.",
  "Research the semiconductor industry and write an investment memo on the most attractive company.",
];

function Block({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <p className="font-semibold">{title}</p>
      <ul className="mt-1 list-disc space-y-1 pl-5 text-[14.5px] text-[#2a3555]">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}

function ToolDrawer({ tool, onClose }: { tool: Tool; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-label={`${tool.name} profile`}>
      <button type="button" aria-label="Close profile" className="absolute inset-0 bg-night/40" onClick={onClose} />
      <div className="reveal relative h-full w-full max-w-[460px] overflow-y-auto bg-white p-6 shadow-[-12px_0_40px_rgba(10,19,48,0.18)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[30px]">{tool.name}</h2>
            <p className="mt-1 text-[14px] text-mute">
              {tool.category}, by {tool.developer}
            </p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="rounded-lg border border-line p-2 text-mute hover:text-ink">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="mt-3">
          <OriginBadge origin={tool.origin} />
        </div>
        <p className="mt-4">{tool.description}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tool.functions.map((f) => (
            <FunctionChip key={f} fn={f} />
          ))}
        </div>
        <div className="mt-5 space-y-4">
          <Block title="What it does" items={tool.capabilities} />
          <Block title="You provide" items={tool.inputs} />
          <Block title="You get" items={tool.outputs} />
          <Block title="Limitations" items={tool.limitations} />
        </div>
        <Link href={`/tools/${tool.id}`} className="btn btn-primary mt-6">
          Open the full profile
        </Link>
      </div>
    </div>
  );
}

export function Planner({ mode, initialRequest, toolCount }: { mode: AiMode; initialRequest: string; toolCount: number }) {
  const autorun = initialRequest.trim().length >= 12;
  const [request, setRequest] = useState(initialRequest);
  const [busy, setBusy] = useState(autorun);
  const [error, setError] = useState("");
  const [inputError, setInputError] = useState("");
  const [plan, setPlan] = useState<WorkflowPlan | null>(null);
  const [tools, setTools] = useState<Record<string, Tool>>({});
  const [open, setOpen] = useState<Tool | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const fetchPlan = useCallback(async (text: string) => {
    const res = await fetch("/api/workflow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ request: text }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "The workflow could not be planned.");
    return data as { plan: WorkflowPlan; tools: Tool[] };
  }, []);

  const show = useCallback((p: Promise<{ plan: WorkflowPlan; tools: Tool[] }>) => {
    p.then((data) => {
      setTools(Object.fromEntries(data.tools.map((t) => [t.id, t])));
      setPlan(data.plan);
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    })
      .catch((e) => setError(e instanceof Error ? e.message : "The workflow could not be planned."))
      .finally(() => setBusy(false));
  }, []);

  const run = (text: string) => {
    if (text.trim().length < 12) {
      setInputError("Describe the research task in a sentence or more.");
      return;
    }
    setInputError("");
    setBusy(true);
    setError("");
    setPlan(null);
    show(fetchPlan(text));
  };

  // Arriving from the dashboard with a task already typed: plan it straight away.
  useEffect(() => {
    if (autorun) show(fetchPlan(initialRequest));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(request);
        }}
        noValidate
        className="rounded-2xl border border-line bg-white p-5 sm:p-6"
      >
        <label htmlFor="request" className="font-semibold">
          Research task
        </label>
        <textarea
          id="request"
          rows={3}
          className="field mt-2 text-[16px]"
          value={request}
          onChange={(e) => {
            setRequest(e.target.value);
            if (inputError) setInputError("");
          }}
          placeholder="I want to analyze a company's financial performance, identify competitors, build a valuation, and prepare a pitch."
          aria-invalid={!!inputError}
        />
        {inputError && <p className="mt-1.5 text-[13.5px] text-warn">{inputError}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <button type="submit" className="btn btn-primary" disabled={busy}>
            <Waypoints size={17} aria-hidden="true" /> Plan workflow
          </button>
          {busy ? (
            <Loading>
              {mode === "live" ? `Planning against ${toolCount} tools on record` : `Matching against ${toolCount} tools on record`}
            </Loading>
          ) : (
            <ModeLabel mode={mode} live="Planned by AI" demo="Demo Mode: rule-based planner, no LLM" />
          )}
        </div>
        <div className="mt-5 border-t border-line pt-4">
          <p className="text-[13.5px] text-mute">Try one of these</p>
          <div className="mt-2 flex flex-col gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                disabled={busy}
                onClick={() => {
                  setRequest(ex);
                  run(ex);
                }}
                className="rounded-lg px-3 py-2 text-left text-[14.5px] text-[#2a3555] ring-1 ring-line transition-colors hover:bg-paper"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>
      </form>

      {error && (
        <div className="mt-5">
          <ErrorNote>{error}</ErrorNote>
        </div>
      )}

      <div ref={resultRef} className="scroll-mt-6">
        {plan && (
          <section className="reveal mt-10" aria-label="Recommended workflow">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-[30px]">Recommended workflow</h2>
              <ModeLabel
                mode={plan.mode}
                live="Generated by AI from the current registry"
                demo="Simulated: rule-based plan, no LLM"
              />
            </div>
            <p className="mt-2 max-w-[72ch] text-mute">{plan.objective}</p>
            {plan.mode === "demo" && (
              <p className="mt-3 max-w-[72ch] rounded-xl border border-dawn/50 bg-sim-50 px-4 py-3 text-[14px] text-sim">
                This plan was built by matching keywords in the request to each tool&apos;s documented functions. It reads
                the live registry, so newly submitted tools appear, but it is not AI reasoning. Add an API key to plan
                with an LLM.
              </p>
            )}

            <ol className="mt-8">
              {plan.steps.map((s, i) => {
                const last = i === plan.steps.length - 1;
                return (
                  <li key={`${s.title}-${i}`} className="relative grid grid-cols-[36px_1fr] gap-x-4 sm:grid-cols-[44px_1fr] sm:gap-x-5">
                    {/* The path: one node per step, joined by a line. */}
                    <div className="flex flex-col items-center" aria-hidden="true">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-[15px] font-semibold text-white ring-4 ring-paper sm:h-11 sm:w-11">
                        {i + 1}
                      </span>
                      {!last && <span className="w-px flex-1 bg-ink/25" />}
                    </div>

                    <div className={last ? "pb-2" : "pb-3"}>
                      <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
                        <h3 className="display text-[24px]">{s.title}</h3>
                        <p className="mt-1 text-mute">{s.subtask}</p>

                        {s.tools.length ? (
                          <ul className="mt-4 space-y-2.5">
                            {s.tools.map((p) => {
                              const t = tools[p.toolId];
                              if (!t) return null;
                              const rec = p.role === "recommended";
                              return (
                                <li key={p.toolId}>
                                  <button
                                    type="button"
                                    onClick={() => setOpen(t)}
                                    className={`block w-full rounded-xl p-4 text-left transition-colors ${
                                      rec ? "bg-sky-50 ring-1 ring-sky/30 hover:ring-sky" : "bg-paper ring-1 ring-line hover:ring-ink/40"
                                    }`}
                                  >
                                    <span className="flex flex-wrap items-center gap-2">
                                      <span className="display text-[20px] underline decoration-ink/25 underline-offset-4">{t.name}</span>
                                      <OriginBadge origin={t.origin} />
                                      <span className={`text-[12.5px] font-semibold ${rec ? "text-sky" : "text-mute"}`}>
                                        {rec ? "Recommended for this step" : "Alternative"}
                                      </span>
                                    </span>
                                    <span className="mt-1.5 block text-[14.5px] text-[#2a3555]">{p.rationale}</span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        ) : (
                          <p className="mt-4 rounded-xl border border-dashed border-line p-4 text-[14.5px] text-mute">
                            No tool on record covers this step. It is a candidate for a new tool.
                          </p>
                        )}

                        {(s.inputs.length > 0 || s.outputs.length > 0) && (
                          <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div>
                              <p className="text-[13.5px] font-semibold">You provide</p>
                              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[14px] text-[#2a3555]">
                                {s.inputs.map((x) => (
                                  <li key={x}>{x}</li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <p className="text-[13.5px] font-semibold">You get</p>
                              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[14px] text-[#2a3555]">
                                {s.outputs.map((x) => (
                                  <li key={x}>{x}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        )}

                        {s.limitations.length > 0 && (
                          <div className="mt-4">
                            <p className="text-[13.5px] font-semibold">Keep in mind</p>
                            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[14px] text-mute">
                              {s.limitations.map((x) => (
                                <li key={x}>{x}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {s.handoff && (
                        <p className={`flex gap-2.5 px-1 text-[14px] text-[#2a3555] ${last ? "mt-3" : "my-3"}`}>
                          {!last && <ArrowDown size={16} className="mt-0.5 shrink-0 text-dawn" aria-hidden="true" />}
                          <span>
                            <span className="font-semibold">{last ? "Before you present: " : "Handoff: "}</span>
                            {s.handoff}
                          </span>
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            {plan.gaps.length > 0 && (
              <div className="mt-6 rounded-2xl border border-line bg-white p-5">
                <p className="font-semibold">Gaps</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[14.5px] text-mute">
                  {plan.gaps.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
              </div>
            )}

            <p className="mt-6 max-w-[72ch] text-[13.5px] text-mute">
              Recommendations are based on what each tool&apos;s profile documents. The hub has no performance data, so
              &quot;recommended&quot; means the closest documented fit for the step, not a quality ranking. The tools
              are not run for you.
            </p>
          </section>
        )}
      </div>

      {open && <ToolDrawer tool={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
