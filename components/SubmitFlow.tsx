"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Sparkles } from "lucide-react";
import {
  CATEGORIES,
  FUNCTIONS,
  FUNCTION_KEYS,
  type AiMode,
  type Comparison,
  type FunctionKey,
  type SimilarMatch,
  type Tool,
  type ToolProfile,
} from "@/lib/types";
import { ComparisonView } from "./ComparisonView";
import { ErrorNote, FunctionChip, Loading, ModeLabel } from "./ui";

type Step = "describe" | "review" | "published";
type SimilarResult = { match: SimilarMatch; tool: Tool; comparison: Comparison };

const LIST_FIELDS: { key: "capabilities" | "useCases" | "inputs" | "outputs" | "limitations"; label: string; hint: string }[] = [
  { key: "capabilities", label: "What it does", hint: "One capability per line" },
  { key: "useCases", label: "Use it for", hint: "One use case per line" },
  { key: "inputs", label: "Inputs", hint: "What the user provides, one per line" },
  { key: "outputs", label: "Outputs", hint: "What the tool returns, one per line" },
  { key: "limitations", label: "Limitations", hint: "One per line" },
];

const toLines = (v: string) => v.split("\n").map((s) => s.trim()).filter(Boolean);

export function SubmitFlow({ mode, sampleReadme }: { mode: AiMode; sampleReadme: string }) {
  const [step, setStep] = useState<Step>("describe");
  const [developer, setDeveloper] = useState("");
  const [toolName, setToolName] = useState("");
  const [link, setLink] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [docs, setDocs] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState<{ developer?: string; docs?: string }>({});

  const [profile, setProfile] = useState<ToolProfile | null>(null);
  const [draftMode, setDraftMode] = useState<AiMode>(mode);
  const [readmeNote, setReadmeNote] = useState("");
  const [lists, setLists] = useState<Record<string, string>>({});
  const [tagsText, setTagsText] = useState("");

  const [similar, setSimilar] = useState<SimilarResult[] | null>(null);
  const [similarBusy, setSimilarBusy] = useState(false);
  const [similarError, setSimilarError] = useState("");

  const [published, setPublished] = useState<Tool | null>(null);

  function currentProfile(): ToolProfile | null {
    if (!profile) return null;
    return {
      ...profile,
      tags: tagsText.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 8),
      capabilities: toLines(lists.capabilities ?? ""),
      useCases: toLines(lists.useCases ?? ""),
      inputs: toLines(lists.inputs ?? ""),
      outputs: toLines(lists.outputs ?? ""),
      limitations: toLines(lists.limitations ?? ""),
    };
  }

  async function checkSimilar(p: ToolProfile) {
    setSimilarBusy(true);
    setSimilarError("");
    try {
      const res = await fetch("/api/similarity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft: p }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "The overlap check failed.");
      setSimilar(data.matches);
    } catch (e) {
      setSimilarError(e instanceof Error ? e.message : "The overlap check failed.");
    } finally {
      setSimilarBusy(false);
    }
  }

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    const fe: typeof fieldError = {};
    if (!developer.trim()) fe.developer = "Enter your name so members know who to ask.";
    if (docs.trim().length < 40 && !githubUrl.trim()) fe.docs = "Write at least 40 characters describing the tool, or paste your README.";
    setFieldError(fe);
    if (Object.keys(fe).length) return;

    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ docs, githubUrl, name: toolName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "The profile could not be generated.");
      const p = data.profile as ToolProfile;
      setProfile(p);
      setDraftMode(data.mode);
      setLists({
        capabilities: p.capabilities.join("\n"),
        useCases: p.useCases.join("\n"),
        inputs: p.inputs.join("\n"),
        outputs: p.outputs.join("\n"),
        limitations: p.limitations.join("\n"),
      });
      setTagsText(p.tags.join(", "));
      setReadmeNote(
        data.readme?.attempted
          ? data.readme.retrieved
            ? "The README was retrieved from GitHub and included."
            : `The GitHub link was not read (${data.readme.reason}). This draft uses only the pasted text.`
          : "",
      );
      setStep("review");
      window.scrollTo({ top: 0 });
      void checkSimilar(p);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The profile could not be generated.");
    } finally {
      setBusy(false);
    }
  }

  async function publish() {
    const p = currentProfile();
    if (!p) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/tools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...p,
          developer: developer.trim(),
          url: link.trim() || githubUrl.trim(),
          access: "",
          profileSource: draftMode === "live" ? "ai-live" : "rule-based",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "The tool could not be published.");
      setPublished(data.tool);
      setStep("published");
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "The tool could not be published.");
    } finally {
      setBusy(false);
    }
  }

  const steps: { id: Step; label: string }[] = [
    { id: "describe", label: "Describe" },
    { id: "review", label: "Review the draft" },
    { id: "published", label: "Published" },
  ];
  const stepIndex = steps.findIndex((s) => s.id === step);

  return (
    <div>
      <ol className="mb-8 flex flex-wrap gap-x-6 gap-y-2 text-[14px]">
        {steps.map((s, i) => (
          <li key={s.id} aria-current={i === stepIndex ? "step" : undefined} className={`flex items-center gap-2 ${i === stepIndex ? "font-semibold text-ink" : "text-mute"}`}>
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[12.5px] ${
                i < stepIndex ? "bg-live text-white" : i === stepIndex ? "bg-ink text-white" : "border border-line bg-white"
              }`}
            >
              {i < stepIndex ? <Check size={13} aria-hidden="true" /> : i + 1}
            </span>
            {s.label}
          </li>
        ))}
      </ol>

      {step === "describe" && (
        <form onSubmit={generate} noValidate className="grid gap-8 lg:grid-cols-[1fr_300px]">
          <div className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="developer" className="font-semibold">
                  Your name
                </label>
                <input id="developer" className="field mt-1.5" value={developer} onChange={(e) => { setDeveloper(e.target.value); setFieldError((f) => ({ ...f, developer: undefined })); }} placeholder="Layla Hassan" aria-invalid={!!fieldError.developer} />
                {fieldError.developer && <p className="mt-1.5 text-[13.5px] text-warn">{fieldError.developer}</p>}
              </div>
              <div>
                <label htmlFor="toolName" className="font-semibold">
                  Tool name <span className="font-normal text-mute">(optional)</span>
                </label>
                <input id="toolName" className="field mt-1.5" value={toolName} onChange={(e) => setToolName(e.target.value)} placeholder="Taken from the README if left blank" />
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-end justify-between gap-2">
                <label htmlFor="docs" className="font-semibold">
                  README or description
                </label>
                <button type="button" className="text-[14px] font-semibold text-sky underline decoration-sky/30 underline-offset-4 hover:decoration-sky" onClick={() => { setDocs(sampleReadme); setDeveloper((d) => d || "Layla Hassan"); setFieldError({}); }}>
                  Load a sample README
                </button>
              </div>
              <textarea id="docs" rows={14} className="field mt-1.5 font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[13.5px] leading-relaxed" value={docs} onChange={(e) => { setDocs(e.target.value); setFieldError((f) => ({ ...f, docs: undefined })); }} placeholder={"# My tool\n\nWhat it does, what you give it, what it returns, and what it cannot do."} aria-invalid={!!fieldError.docs} />
              {fieldError.docs && <p className="mt-1.5 text-[13.5px] text-warn">{fieldError.docs}</p>}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="github" className="font-semibold">
                  GitHub repository <span className="font-normal text-mute">(optional)</span>
                </label>
                <input id="github" className="field mt-1.5" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/owner/repo" inputMode="url" />
                <p className="mt-1.5 text-[13px] text-mute">Public repositories only. The README is read; no code is run.</p>
              </div>
              <div>
                <label htmlFor="link" className="font-semibold">
                  Link to the tool <span className="font-normal text-mute">(optional)</span>
                </label>
                <input id="link" className="field mt-1.5" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" inputMode="url" />
              </div>
            </div>

            {error && <ErrorNote>{error}</ErrorNote>}
            <div className="flex flex-wrap items-center gap-4">
              <button type="submit" className="btn btn-primary" disabled={busy}>
                <Sparkles size={17} aria-hidden="true" /> {mode === "live" ? "Generate profile with AI" : "Generate profile"}
              </button>
              {busy && <Loading>{mode === "live" ? "Reading the documentation" : "Drafting from the documentation"}</Loading>}
            </div>
          </div>

          <aside className="h-fit rounded-2xl border border-line bg-white p-5 text-[14.5px]">
            <p className="font-semibold">What happens next</p>
            <ol className="mt-2 list-decimal space-y-2 pl-5 text-mute">
              <li>The hub drafts a profile: capabilities, use cases, inputs, outputs, limitations and category.</li>
              <li>It checks for tools already on record that do something similar.</li>
              <li>You edit anything that is wrong, then publish.</li>
            </ol>
            <div className="mt-4">
              <ModeLabel mode={mode} live="Drafted by AI" demo="Demo Mode: drafted by rules, no LLM" />
            </div>
            {mode === "demo" && (
              <p className="mt-2 text-[13px] text-mute">
                The rule-based draft reads Markdown headings and lists. With an API key the draft is written by an LLM
                and handles any format.
              </p>
            )}
          </aside>
        </form>
      )}

      {step === "review" && profile && (
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            <div className={`rounded-2xl border p-4 ${draftMode === "demo" ? "sim-edge border-dawn/60" : "border-line bg-white"}`}>
              <div className="rounded-xl bg-white p-3">
                <ModeLabel mode={draftMode} live="Drafted by AI from your documentation" demo="Simulated: drafted by rules, no LLM" />
                <p className="mt-2 text-[14.5px] text-mute">
                  Check every field. You know the tool better than the draft does.{readmeNote ? ` ${readmeNote}` : ""}
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="p-name" className="font-semibold">Name</label>
                <input id="p-name" className="field mt-1.5" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
              </div>
              <div>
                <label htmlFor="p-category" className="font-semibold">Category</label>
                <select id="p-category" className="field mt-1.5" value={profile.category} onChange={(e) => setProfile({ ...profile, category: e.target.value as ToolProfile["category"] })}>
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="p-description" className="font-semibold">Description</label>
              <textarea id="p-description" rows={3} className="field mt-1.5" value={profile.description} onChange={(e) => setProfile({ ...profile, description: e.target.value })} />
            </div>

            <fieldset>
              <legend className="font-semibold">Functions</legend>
              <p className="text-[13px] text-mute">Used to find overlapping tools and to match the tool to workflow steps. Pick up to five.</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {FUNCTION_KEYS.map((f) => {
                  const on = profile.functions.includes(f);
                  return (
                    <button
                      key={f}
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        const next = on ? profile.functions.filter((x) => x !== f) : [...profile.functions, f].slice(0, 5);
                        if (next.length) setProfile({ ...profile, functions: next as FunctionKey[] });
                      }}
                      className={`rounded-full border px-3 py-1 text-[13.5px] transition-colors ${on ? "border-sky bg-sky text-white" : "border-line bg-white text-mute hover:border-ink/40"}`}
                    >
                      {FUNCTIONS[f]}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid gap-5 sm:grid-cols-2">
              {LIST_FIELDS.map((f) => (
                <div key={f.key} className={f.key === "capabilities" ? "sm:col-span-2" : ""}>
                  <label htmlFor={`p-${f.key}`} className="font-semibold">{f.label}</label>
                  <p className="text-[13px] text-mute">{f.hint}</p>
                  <textarea id={`p-${f.key}`} rows={f.key === "capabilities" ? 6 : 5} className="field mt-1.5" value={lists[f.key] ?? ""} onChange={(e) => setLists({ ...lists, [f.key]: e.target.value })} />
                </div>
              ))}
              <div>
                <label htmlFor="p-tags" className="font-semibold">Tags</label>
                <p className="text-[13px] text-mute">Separated by commas</p>
                <input id="p-tags" className="field mt-1.5" value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
              </div>
            </div>

            {error && <ErrorNote>{error}</ErrorNote>}
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className="btn btn-primary" onClick={publish} disabled={busy}>
                Publish tool
              </button>
              <button type="button" className="btn btn-quiet" onClick={() => { setStep("describe"); setError(""); }} disabled={busy}>
                Back to documentation
              </button>
              {busy && <Loading>Publishing</Loading>}
            </div>
          </div>

          <aside className="h-fit space-y-4">
            <div className="rounded-2xl border border-line bg-white p-5">
              <p className="display text-[20px]">Similar tools on record</p>
              {similarBusy && <div className="mt-3"><Loading>Checking for overlap</Loading></div>}
              {similarError && <div className="mt-3"><ErrorNote>{similarError}</ErrorNote></div>}
              {similar && !similarBusy && similar.length === 0 && (
                <p className="mt-2 text-[14.5px] text-mute">Nothing on record documents the same functions. This tool fills a gap.</p>
              )}
              {similar && !similarBusy && similar.length > 0 && (
                <p className="mt-2 text-[14.5px] text-mute">
                  {similar.length === 1 ? "One tool overlaps" : `${similar.length} tools overlap`} with this draft. Publishing is still fine; the comparison helps members tell them apart.
                </p>
              )}
              <button type="button" className="btn btn-quiet mt-3 w-full" disabled={similarBusy} onClick={() => { const p = currentProfile(); if (p) void checkSimilar(p); }}>
                Check again with my edits
              </button>
            </div>
            {similar?.map((s) => (
              <div key={s.tool.id} className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5 text-[14px]">
                  <Link href={`/tools/${s.tool.id}`} target="_blank" className="font-semibold underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
                    {s.tool.name}
                  </Link>
                  {s.match.sharedFunctions.map((f) => (
                    <FunctionChip key={f} fn={f} />
                  ))}
                </div>
                <ComparisonView compact comparison={s.comparison} names={{ __draft__: `${profile.name} (this draft)`, [s.tool.id]: s.tool.name }} />
              </div>
            ))}
          </aside>
        </div>
      )}

      {step === "published" && published && (
        <div className="reveal max-w-[640px] rounded-2xl border border-line bg-white p-7">
          <p className="flex h-10 w-10 items-center justify-center rounded-full bg-live-50 text-live">
            <Check size={20} aria-hidden="true" />
          </p>
          <h2 className="mt-4 text-[30px]">{published.name} is published</h2>
          <p className="mt-2 text-mute">
            It is in the repository now, it will show up in overlap checks, and the workflow planner can recommend it.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/tools/${published.id}`} className="btn btn-primary">
              View the profile
            </Link>
            <Link href="/planner" className="btn btn-quiet">
              Plan a workflow
            </Link>
            <Link href="/tools" className="btn btn-quiet">
              Explore tools
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
