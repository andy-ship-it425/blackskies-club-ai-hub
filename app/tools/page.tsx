import Link from "next/link";
import { RepositoryBrowser } from "@/components/RepositoryBrowser";
import { PageHeader } from "@/components/ui";
import { canDelete, getAllTools } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ToolsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; origin?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const tools = await getAllTools();
  return (
    <>
      <PageHeader
        title="Explore tools"
        lead="Every AI tool on record at Blackskies, member-built and external. Search by what you need done."
      >
        <Link href="/submit" className="btn btn-primary">
          Submit a tool
        </Link>
      </PageHeader>
      <RepositoryBrowser
        tools={tools}
        deletableIds={tools.filter(canDelete).map((t) => t.id)}
        initial={{ category: sp.category ?? "", origin: sp.origin ?? "", q: sp.q ?? "" }}
      />
    </>
  );
}
