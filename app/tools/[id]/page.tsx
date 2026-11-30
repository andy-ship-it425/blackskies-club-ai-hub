import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ExternalLink } from "lucide-react";
import { CompareTools } from "@/components/CompareTools";
import { FunctionChip, OriginBadge, sourceText } from "@/components/ui";
import { findSimilar } from "@/lib/similarity";
import { getAllTools } from "@/lib/store";

export const dynamic = "force-dynamic";

function List({ title, items, empty }: { title: string; items: string[]; empty: string }) {
  return (
    <section>
      <h2 className="text-[21px]">{title}</h2>
      {items.length ? (
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] text-[#2a3555]">
          {items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-mute">{empty}</p>
      )}
    </section>
  );
}

export default async function ToolPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tools = await getAllTools();
  const tool = tools.find((t) => t.id === id);
  if (!tool) notFound();

  const pool = tools.filter((t) => t.origin === tool.origin || tool.origin === "internal");
  const similar = findSimilar(tool, tool.origin === "internal" ? tools.filter((t) => t.origin === "internal") : pool);
  const names = Object.fromEntries(tools.map((t) => [t.id, t.name]));

  return (
    <article>
      <p className="text-[14px] text-mute">
        <Link href="/tools" className="underline decoration-ink/25 underline-offset-4 hover:decoration-ink">
          Explore tools
        </Link>{" "}
        / {tool.category}
      </p>

      <header className="mt-3 border-b border-line pb-7">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[40px] sm:text-[46px]">{tool.name}</h1>
          <OriginBadge origin={tool.origin} />
        </div>
        <p className="mt-2 text-mute">
          {tool.origin === "internal" ? "Built by" : "Provided by"} <span className="font-semibold text-ink">{tool.developer}</span>
          {tool.developerNote ? `, ${tool.developerNote.charAt(0).toLowerCase()}${tool.developerNote.slice(1)}` : ""}. Added{" "}
          {tool.createdAt}.
        </p>
        <p className="mt-4 max-w-[68ch] text-[17px]">{tool.description}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {tool.functions.map((f) => (
            <FunctionChip key={f} fn={f} />
          ))}
          {tool.tags.map((t) => (
            <span key={t} className="rounded-md border border-line px-2 py-0.5 text-[12.5px] text-mute">
              {t}
            </span>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {tool.url && (
            <a href={tool.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              Open {tool.origin === "external" ? "site" : "tool"} <ExternalLink size={16} aria-hidden="true" />
            </a>
          )}
          <span className="text-[14px] text-mute">Access: {tool.access}</span>
        </div>
      </header>

      <div className="mt-8 grid gap-x-12 gap-y-9 lg:grid-cols-2">
        <List title="What it does" items={tool.capabilities} empty="No capabilities documented." />
        <List title="Use it for" items={tool.useCases} empty="No use cases documented." />
      </div>

      <section className="mt-9">
        <h2 className="text-[21px]">Inputs and outputs</h2>
        <div className="mt-3 grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr]">
          <div className="rounded-2xl border border-line bg-white p-5">
            <p className="font-semibold">You provide</p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] text-[#2a3555]">
              {tool.inputs.length ? tool.inputs.map((i) => <li key={i}>{i}</li>) : <li>Not documented</li>}
            </ul>
          </div>
          <div className="hidden items-center text-mute md:flex" aria-hidden="true">
            <ArrowRight size={22} />
          </div>
          <div className="rounded-2xl border border-line bg-white p-5">
            <p className="font-semibold">You get</p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] text-[#2a3555]">
              {tool.outputs.length ? tool.outputs.map((i) => <li key={i}>{i}</li>) : <li>Not documented</li>}
            </ul>
          </div>
        </div>
        {tool.example && (
          <div className="mt-3 rounded-2xl bg-paper p-5 text-[14.5px] ring-1 ring-line">
            <p>
              <span className="font-semibold">Example input:</span> {tool.example.input}
            </p>
            <p className="mt-1.5">
              <span className="font-semibold">Example output:</span> {tool.example.output}
            </p>
          </div>
        )}
      </section>

      <div className="mt-9">
        <List title="Limitations" items={tool.limitations} empty="No limitations documented. Ask the developer before relying on it." />
      </div>

      <section className="mt-10 border-t border-line pt-8">
        <h2 className="text-[24px]">Similar tools</h2>
        {similar.length ? (
          <>
            <p className="mt-2 max-w-[64ch] text-mute">
              These tools document some of the same functions as {tool.name}.
            </p>
            <ul className="mt-4 space-y-4">
              {similar.map((m) => (
                <li key={m.toolId} className="rounded-2xl border border-line bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link href={`/tools/${m.toolId}`} className="display text-[21px] underline decoration-ink/25 underline-offset-[5px] hover:decoration-ink">
                      {names[m.toolId]}
                    </Link>
                    <span className="flex flex-wrap gap-1.5">
                      {m.sharedFunctions.map((f) => (
                        <FunctionChip key={f} fn={f} />
                      ))}
                    </span>
                  </div>
                  <div className="mt-3">
                    <CompareTools ids={[tool.id, m.toolId]} names={names} label={`Compare with ${tool.name}`} />
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-2 text-mute">No other tool on record documents the same functions.</p>
        )}
      </section>

      <p className="mt-10 text-[13px] text-mute">{sourceText(tool.profileSource)}.</p>
    </article>
  );
}
