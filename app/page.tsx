import Link from "next/link";
import { ArrowUpRight, FilePlus2, Library, Waypoints } from "lucide-react";
import { OriginBadge, FunctionChip } from "@/components/ui";
import { findClusters } from "@/lib/similarity";
import { getAllTools } from "@/lib/store";
import { CATEGORIES, FUNCTIONS } from "@/lib/types";

export const dynamic = "force-dynamic";

const FEATURED = [
  {
    title: "Full stock pitch",
    q: "I want to analyze NVIDIA's financial performance, identify competitors, build a valuation, and prepare an investment pitch.",
  },
  {
    title: "Earnings update",
    q: "Summarize the latest earnings call for a company we cover, check how guidance has changed over the year, and review recent news.",
  },
  {
    title: "Industry deep dive",
    q: "Research the semiconductor industry, map the main competitors, and write an investment memo on the most attractive company.",
  },
];

export default async function Dashboard() {
  const tools = await getAllTools();
  const internal = tools.filter((t) => t.origin === "internal");
  const external = tools.filter((t) => t.origin === "external");
  const clusters = findClusters(internal);
  const recent = [...internal].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const byCategory = CATEGORIES.map((c) => ({ c, n: tools.filter((t) => t.category === c).length })).filter((x) => x.n);
  const max = Math.max(...byCategory.map((x) => x.n));
  const name = (id: string) => tools.find((t) => t.id === id)?.name ?? id;

  return (
    <div className="space-y-12">
      <section className="rounded-3xl bg-night px-6 py-9 text-white sm:px-10 sm:py-12">
        <h1 className="max-w-[18ch] text-[38px] sm:text-[50px]">What are you researching?</h1>
        <p className="mt-3 max-w-[58ch] text-[16px] text-[#c3cce6]">
          Describe the task. The hub checks the {tools.length} tools on record and recommends which to use, in what
          order, and how the output of one feeds the next.
        </p>
        <form action="/planner" method="get" className="mt-6 flex max-w-[760px] flex-col gap-3 sm:flex-row">
          <label htmlFor="hero-q" className="sr-only">
            Research task
          </label>
          <input
            id="hero-q"
            name="q"
            required
            minLength={12}
            placeholder="Analyze NVIDIA's financials, find its competitors and build a valuation"
            className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-[16px] text-white placeholder:text-[#8f9bc2] focus:outline-2 focus:outline-dawn"
          />
          <button type="submit" className="btn bg-dawn text-night hover:bg-[#f6c261]">
            <Waypoints size={18} aria-hidden="true" /> Plan a workflow
          </button>
        </form>
        <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[14.5px]">
          <Link href="/tools" className="flex items-center gap-2 text-[#dfe5f7] underline decoration-white/30 underline-offset-4 hover:decoration-white">
            <Library size={16} aria-hidden="true" /> Explore tools
          </Link>
          <Link href="/submit" className="flex items-center gap-2 text-[#dfe5f7] underline decoration-white/30 underline-offset-4 hover:decoration-white">
            <FilePlus2 size={16} aria-hidden="true" /> Submit a tool
          </Link>
        </div>
      </section>

      <section aria-label="Registry at a glance" className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h2 className="text-[26px]">On record</h2>
          <p className="mt-2 max-w-[52ch] text-mute">
            {tools.length} tools: {internal.length} built by members and {external.length} external products and data
            sources. {clusters.length} groups of member-built tools overlap.
          </p>
          <ul className="mt-5 space-y-2.5">
            {byCategory.map(({ c, n }) => (
              <li key={c}>
                <Link href={`/tools?category=${encodeURIComponent(c)}`} className="group block">
                  <span className="flex items-baseline justify-between text-[14.5px]">
                    <span className="group-hover:underline group-hover:underline-offset-4">{c}</span>
                    <span className="tabular-nums text-mute">{n}</span>
                  </span>
                  <span className="mt-1 block h-1.5 rounded-full bg-line">
                    <span className="block h-1.5 rounded-full bg-ink" style={{ width: `${(n / max) * 100}%` }} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-[26px]">Recently submitted</h2>
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
            {recent.map((t) => (
              <li key={t.id}>
                <Link href={`/tools/${t.id}`} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-paper">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{t.name}</span>
                    <span className="block truncate text-[13px] text-mute">
                      {t.developer}, {t.category.toLowerCase()}
                    </span>
                  </span>
                  <span className="shrink-0 text-[13px] tabular-nums text-mute">{t.createdAt}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[26px]">Overlapping tools</h2>
            <p className="mt-2 max-w-[60ch] text-mute">
              Member-built tools that document the same function. Compare them before building another.
            </p>
          </div>
          <Link href="/overlaps" className="btn btn-quiet">
            See all {clusters.length} groups
          </Link>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {clusters.slice(0, 3).map((c) => (
            <Link
              key={c.toolIds.join()}
              href="/overlaps"
              className="rounded-2xl border border-line bg-white p-5 transition-colors hover:border-ink/40"
            >
              <p className="display text-[19px] leading-snug">{c.toolIds.map(name).join(", ")}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {c.sharedFunctions.slice(0, 2).map((f) => (
                  <FunctionChip key={f} fn={f} />
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-[26px]">Workflows to try</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {FEATURED.map((f) => (
            <Link
              key={f.title}
              href={`/planner?q=${encodeURIComponent(f.q)}`}
              className="flex flex-col rounded-2xl border border-line bg-white p-5 transition-colors hover:border-ink/40"
            >
              <span className="flex items-center justify-between font-semibold">
                {f.title} <ArrowUpRight size={17} className="text-mute" aria-hidden="true" />
              </span>
              <span className="mt-2 text-[14.5px] text-mute">{f.q}</span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-label="What the hub's AI does" className="rounded-2xl border border-line bg-white p-6">
        <h2 className="text-[22px]">What the AI does here</h2>
        <dl className="mt-4 grid gap-6 md:grid-cols-3">
          <div>
            <dt className="font-semibold">Documents new tools</dt>
            <dd className="mt-1 text-[14.5px] text-mute">
              Reads a README and drafts a standard profile for the developer to edit.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Explains overlap</dt>
            <dd className="mt-1 text-[14.5px] text-mute">
              Finds tools with the same documented function and says how they differ. It does not rank them.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Plans workflows</dt>
            <dd className="mt-1 text-[14.5px] text-mute">
              Breaks a research task into steps and recommends tools for each, covering {Object.keys(FUNCTIONS).length}{" "}
              research functions.
            </dd>
          </div>
        </dl>
        <p className="mt-5 flex items-center gap-2 text-[13.5px] text-mute">
          <OriginBadge origin="internal" /> marks tools built by club members.
          <OriginBadge origin="external" /> marks outside products.
        </p>
      </section>
    </div>
  );
}
