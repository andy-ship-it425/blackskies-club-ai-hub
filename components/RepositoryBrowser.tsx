"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Trash2 } from "lucide-react";
import { CATEGORIES, FUNCTIONS, type Tool } from "@/lib/types";
import { ToolCard } from "./ui";

function haystack(t: Tool): string {
  return [
    t.name,
    t.developer,
    t.description,
    t.category,
    ...t.tags,
    ...t.capabilities,
    ...t.useCases,
    ...t.inputs,
    ...t.outputs,
    ...t.functions.map((f) => FUNCTIONS[f]),
  ]
    .join(" ")
    .toLowerCase();
}

export function RepositoryBrowser({
  tools,
  deletableIds,
  initial,
}: {
  tools: Tool[];
  deletableIds: string[];
  initial: { category: string; origin: string; q: string };
}) {
  const [q, setQ] = useState(initial.q);
  const [category, setCategory] = useState(initial.category);
  const [origin, setOrigin] = useState(initial.origin);
  const router = useRouter();
  const [confirmId, setConfirmId] = useState("");
  const [deleting, setDeleting] = useState("");
  const [deleted, setDeleted] = useState<string[]>([]);
  const [deleteError, setDeleteError] = useState("");

  async function deleteTool(id: string) {
    setDeleting(id);
    setDeleteError("");
    try {
      const res = await fetch(`/api/tools/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok && res.status !== 404) throw new Error();
      setDeleted((d) => [...d, id]);
      router.refresh();
    } catch {
      setDeleteError("The tool could not be deleted. Try again.");
    } finally {
      setDeleting("");
      setConfirmId("");
    }
  }

  const current = useMemo(() => tools.filter((t) => !deleted.includes(t.id)), [tools, deleted]);
  const indexed = useMemo(() => current.map((t) => ({ t, text: haystack(t) })), [current]);
  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return indexed
      .filter(({ t, text }) => {
        if (category && t.category !== category) return false;
        if (origin && t.origin !== origin) return false;
        return words.every((w) => text.includes(w));
      })
      .map(({ t }) => t);
  }, [indexed, q, category, origin]);

  const origins = [
    { value: "", label: "All" },
    { value: "internal", label: "Member-built" },
    { value: "external", label: "External" },
  ];

  return (
    <div>
      <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mute" aria-hidden="true" />
          <label htmlFor="tool-search" className="sr-only">
            Search tools
          </label>
          <input
            id="tool-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by task, such as risk factors, comps or earnings call"
            className="field with-icon"
          />
        </div>
        <div>
          <label htmlFor="tool-category" className="sr-only">
            Category
          </label>
          <select id="tool-category" value={category} onChange={(e) => setCategory(e.target.value)} className="field">
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div role="group" aria-label="Origin" className="flex rounded-[10px] border border-line bg-white p-1">
          {origins.map((o) => (
            <button
              key={o.value}
              type="button"
              aria-pressed={origin === o.value}
              onClick={() => setOrigin(o.value)}
              className={`rounded-md px-3 py-1.5 text-[14px] font-medium transition-colors ${
                origin === o.value ? "bg-ink text-white" : "text-mute hover:text-ink"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-[14px] text-mute" aria-live="polite">
        {results.length} of {current.length} tools
      </p>
      {deleteError && (
        <p role="alert" className="mt-3 rounded-xl border border-warn/30 bg-warn-50 px-4 py-3 text-[14px] text-warn">
          {deleteError}
        </p>
      )}

      {results.length ? (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((t) => (
            <li key={t.id}>
              <ToolCard
                tool={t}
                action={
                  !deletableIds.includes(t.id) ? undefined : confirmId === t.id ? (
                    <span className="flex items-center gap-1.5 rounded-lg bg-white text-[13px]">
                      <button
                        type="button"
                        disabled={deleting === t.id}
                        onClick={() => deleteTool(t.id)}
                        className="rounded-md bg-warn px-2.5 py-1 font-semibold text-white disabled:opacity-60"
                      >
                        {deleting === t.id ? "Deleting" : "Delete"}
                      </button>
                      <button
                        type="button"
                        disabled={deleting === t.id}
                        onClick={() => setConfirmId("")}
                        className="rounded-md border border-line px-2.5 py-1 font-semibold text-mute hover:text-ink"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Delete ${t.name}`}
                      title="Delete tool"
                      onClick={() => setConfirmId(t.id)}
                      className="rounded-md p-1.5 text-mute transition-colors hover:bg-warn-50 hover:text-warn"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  )
                }
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-white p-8 text-center">
          <p className="font-semibold">No tool matches that search.</p>
          <p className="mt-1 text-mute">
            Try fewer words or clear the filters. If nothing covers the task, it may be worth building.
          </p>
          <button
            type="button"
            className="btn btn-quiet mt-4"
            onClick={() => {
              setQ("");
              setCategory("");
              setOrigin("");
            }}
          >
            Clear search and filters
          </button>
        </div>
      )}
    </div>
  );
}
