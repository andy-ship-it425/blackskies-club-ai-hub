"use client";

import { useCallback, useEffect, useState } from "react";
import type { Comparison } from "@/lib/types";
import { ComparisonView } from "./ComparisonView";
import { ErrorNote, Loading } from "./ui";

/** Button that fetches and shows a comparison of registered tools. */
export function CompareTools({
  ids,
  names,
  label = "Compare these tools",
  autoLoad = false,
}: {
  ids: string[];
  names: Record<string, string>;
  label?: string;
  autoLoad?: boolean;
}) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">(autoLoad ? "loading" : "idle");
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const [error, setError] = useState("");

  const request = useCallback(async () => {
    const res = await fetch("/api/similarity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "The comparison failed.");
    return data.comparison as Comparison;
  }, [ids]);

  const show = useCallback((p: Promise<Comparison>) => {
    p.then((c) => {
      setComparison(c);
      setState("done");
    }).catch((e) => {
      setError(e instanceof Error ? e.message : "The comparison failed.");
      setState("error");
    });
  }, []);

  const load = () => {
    setState("loading");
    setError("");
    show(request());
  };

  useEffect(() => {
    if (autoLoad) show(request());
    // Only on first render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state === "done" && comparison) return <ComparisonView comparison={comparison} names={names} />;
  return (
    <div className="space-y-3">
      {state === "loading" ? (
        <Loading>Comparing documented capabilities</Loading>
      ) : (
        <button type="button" className="btn btn-quiet" onClick={load}>
          {state === "error" ? "Try the comparison again" : label}
        </button>
      )}
      {state === "error" && <ErrorNote>{error}</ErrorNote>}
    </div>
  );
}
