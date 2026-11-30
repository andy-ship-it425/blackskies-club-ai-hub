import Link from "next/link";
import type { Comparison } from "@/lib/types";
import { ModeLabel } from "./ui";

export function ComparisonView({
  comparison,
  names,
  linkable = true,
  compact = false,
}: {
  comparison: Comparison;
  names: Record<string, string>;
  linkable?: boolean;
  /** Single column, for narrow side panels. */
  compact?: boolean;
}) {
  return (
    <div className={`reveal rounded-xl border p-4 sm:p-5 ${comparison.mode === "demo" ? "border-dawn/50 bg-white" : "border-line bg-white"}`}>
      <ModeLabel mode={comparison.mode} live="Written by AI from the tool profiles" demo="Structured comparison, no LLM" />
      <p className="mt-3 max-w-[70ch] text-[15px]">{comparison.summary}</p>

      {comparison.overlapping.length > 0 && (
        <>
          <h4 className="mt-4 font-semibold">Where they overlap</h4>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[14.5px] text-[#2a3555]">
            {comparison.overlapping.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </>
      )}

      <h4 className="mt-4 font-semibold">How they differ</h4>
      <div className={`mt-2 grid gap-3 ${compact ? "" : "md:grid-cols-2 xl:grid-cols-3"}`}>
        {comparison.distinguishing.map((d) => (
          <div key={d.toolId} className="rounded-lg bg-paper p-3.5">
            <p className="font-semibold">
              {linkable && !d.toolId.startsWith("__") ? (
                <Link href={`/tools/${d.toolId}`} className="underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
                  {names[d.toolId] ?? d.toolId}
                </Link>
              ) : (
                (names[d.toolId] ?? d.toolId)
              )}
            </p>
            {d.points.length ? (
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[14px] text-[#2a3555]">
                {d.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-1.5 text-[14px] text-mute">Nothing documented that the others lack.</p>
            )}
          </div>
        ))}
      </div>
      <p className="mt-4 text-[13px] text-mute">
        Based on documented capabilities only. The hub has no performance data, so it does not rank these tools.
      </p>
    </div>
  );
}
