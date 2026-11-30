import Link from "next/link";
import { CompareTools } from "@/components/CompareTools";
import { FunctionChip, PageHeader } from "@/components/ui";
import { findClusters } from "@/lib/similarity";
import { getAllTools } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function OverlapsPage() {
  const tools = await getAllTools();
  const internal = tools.filter((t) => t.origin === "internal");
  const clusters = findClusters(internal);
  const names = Object.fromEntries(tools.map((t) => [t.id, t.name]));

  return (
    <>
      <PageHeader
        title="Overlapping tools"
        lead="Groups of member-built tools whose profiles document the same function. Each comparison shows what they share and what only one of them does."
      />
      {clusters.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-mute">
          No overlapping tools on record yet.
        </p>
      ) : (
        <ol className="space-y-6">
          {clusters.map((c, i) => (
            <li key={c.toolIds.join()} className="rounded-2xl border border-line bg-white p-5 sm:p-6">
              <h2 className="text-[24px]">
                {c.toolIds.map((id, n) => (
                  <span key={id}>
                    {n > 0 && (n === c.toolIds.length - 1 ? " and " : ", ")}
                    <Link href={`/tools/${id}`} className="underline decoration-ink/25 underline-offset-[5px] hover:decoration-ink">
                      {names[id]}
                    </Link>
                  </span>
                ))}
              </h2>
              <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[14px] text-mute">
                Shared functions:
                {c.sharedFunctions.map((f) => (
                  <FunctionChip key={f} fn={f} />
                ))}
              </p>
              <div className="mt-4">
                <CompareTools ids={c.toolIds} names={names} autoLoad={i === 0} />
              </div>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-8 max-w-[70ch] text-[13.5px] text-mute">
        Overlap is detected from each profile&apos;s documented functions and the wording of its capabilities. Two tools
        can overlap and still both be worth keeping; the comparison is there to help members choose and to avoid building
        the same thing twice.
      </p>
    </>
  );
}
