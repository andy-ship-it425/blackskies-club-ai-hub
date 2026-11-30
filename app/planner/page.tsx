import { Planner } from "@/components/Planner";
import { PageHeader } from "@/components/ui";
import { aiMode } from "@/lib/ai/client";
import { getAllTools } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function PlannerPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const count = (await getAllTools()).length;
  return (
    <>
      <PageHeader
        title="Plan a workflow"
        lead="Describe what you want to produce. You get the steps, the tools on record that fit each one, and what to carry from step to step."
      />
      <Planner mode={aiMode()} initialRequest={(q ?? "").slice(0, 1500)} toolCount={count} />
    </>
  );
}
