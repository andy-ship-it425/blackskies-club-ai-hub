# Blackskies AI Hub: technical notes

A shared home for the AI tools that members of a student investment club build for investment research. Members publish tools, find what already exists, see which tools overlap, and get a recommended combination of tools for a research task.

The flow it demonstrates:

> A student builds an AI tool → submits it → AI documents and categorizes it → the tool is discoverable in the repository → the hub identifies similar tools → another student describes a research task → AI recommends a combination of tools.

**Sample data.** The 15 member-built tools and their developers are fictional and exist to demonstrate the platform. The 8 external resources are real products and data sources; their entries describe documented purpose only and make no pricing claims.

## Run it

You need [Node.js](https://nodejs.org) 20 or later.

```bash
cd blackskies-club-ai-hub
npm install
npm run dev
```

Open http://localhost:3000. The app starts in **Demo Mode** until you add an API key.

If this folder syncs to iCloud, `npm install` creates a large `node_modules` folder that will try to sync too. Either move the project to a folder that does not sync, or rename the folder to `node_modules.nosync` and link it: `mkdir node_modules.nosync && ln -s node_modules.nosync node_modules` before running `npm install`.

## Turn on live AI

1. Create an API key in the [Claude Console](https://platform.claude.com/).
2. Copy `.env.example` to `.env.local`.
3. Put the key after `ANTHROPIC_API_KEY=` and save.
4. Stop the app (Ctrl+C) and run `npm run dev` again.

The sidebar now shows **Live AI**. The key stays on the server: it is read from the environment in `lib/ai/client.ts` and never sent to the browser. `.env.local` is ignored by git.

To use a different Claude model, set `ANTHROPIC_MODEL` in `.env.local`. The default is `claude-sonnet-5-5`.

## Demo Mode and Live AI

Every AI output is labeled with how it was produced.

| Feature | Live AI (key set) | Demo Mode (no key) |
|---|---|---|
| Tool documentation | An LLM reads the README and writes the profile | A rule-based parser reads Markdown headings and lists. Labeled "Simulated: drafted by rules, no LLM" |
| Finding overlapping tools | Structured comparison of documented functions and capability wording (no LLM in either mode) | Same |
| Explaining an overlap | An LLM explains what overlaps and what differs | A structured comparison built from the profiles. Labeled "Structured comparison, no LLM" |
| Workflow planning | An LLM breaks the task into steps and picks tools from the current registry | A rule-based planner matches keywords to documented functions. Labeled "Simulated: rule-based plan, no LLM" |

Demo Mode still reads the live registry, so a tool you submit appears in overlap checks and plans in both modes.

## Three demos

**1. Submit a tool.** Go to *Submit a tool*, click **Load a sample README**, then **Generate profile**. Review the draft (the side panel shows tools already on record that overlap), edit any field, and click **Publish tool**. The tool appears in *Explore tools* and stays after a refresh or restart.

**2. Overlapping tools.** Go to *Overlapping tools*. The first group (FilingLens, 10-K Digest, StatementScout, RatioBench) opens with a comparison of what they share and how they differ. Click **Compare these tools** on any other group, or open a tool's profile and use **Compare with …** under *Similar tools*.

**3. Plan a workflow.** Go to *Plan a workflow* and enter:

> I want to analyze NVIDIA's financial performance, identify competitors, build a valuation, and prepare an investment pitch.

You get a sequence of steps with recommended member-built and external tools, the reason for each, inputs and outputs, limitations, and the handoff between steps. Click any tool to inspect its profile. The same prompt can be entered on the dashboard.

To delete a tool, use the trash icon on its card in *Explore tools*. To reset to the original sample data, stop the app and delete the `.data` folder.

## How it is built

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, the Anthropic SDK and Zod. UI components are written for this project; icons are from lucide-react.

```
app/                 Pages and API routes
  page.tsx           Dashboard
  tools/             Repository and tool profiles
  overlaps/          Groups of overlapping tools
  submit/            Tool submission
  planner/           Workflow planner
  api/               document, tools, similarity, workflow (server-side)
components/          UI components
lib/
  types.ts           One schema for internal and external tools
  schemas.ts         Zod validation for everything the LLM returns and everything saved
  seed.ts            Sample tools, external resources, sample README
  store.ts           Persistence (JSON file in .data/)
  similarity.ts      Overlap detection and structured comparison (no LLM)
  github.ts          Reads a public repository's README
  ai/
    client.ts        The only place the LLM is called
    document.ts      Tool documentation (live + rule-based)
    compare.ts       Overlap explanation (live + structured)
    workflow.ts      Workflow planning (live + rule-based)
```

Design decisions:

- **Structured outputs.** Each LLM call asks the model to answer through a tool whose input schema is generated from a Zod schema, and the answer is validated with the same schema before it is used. A malformed answer is retried once, then reported as an error.
- **No invented tools.** Workflow plans are checked against the registry; any tool ID the model made up is removed and noted under *Gaps*.
- **No rankings.** There is no benchmark data, so prompts and UI copy describe fit and differences and never claim one tool performs better.
- **Untrusted input.** Submitted documentation is treated as data: it is never executed, and prompts tell the model to ignore instructions inside it. A GitHub link only counts as read if the README was actually retrieved, and the review screen says which happened.
- **Replaceable sample data.** Real tools use the same `Tool` type as the samples. Remove entries from `lib/seed.ts` as real ones are submitted.
