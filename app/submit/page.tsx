import { SubmitFlow } from "@/components/SubmitFlow";
import { PageHeader } from "@/components/ui";
import { aiMode } from "@/lib/ai/client";
import { SAMPLE_README } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default function SubmitPage() {
  return (
    <>
      <PageHeader
        title="Submit a tool"
        lead="Paste your README. The hub drafts a standard profile, you correct it, and the tool becomes available to every member and to the workflow planner."
      />
      <SubmitFlow mode={aiMode()} sampleReadme={SAMPLE_README} />
    </>
  );
}
