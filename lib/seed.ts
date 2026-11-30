import type { Tool } from "./types";

// Sample ecosystem for Blackskies Investments.
// The 15 internal tools and their student developers are fictional and exist to
// demonstrate the platform. The external resources are real products; their
// entries describe documented purpose only and make no pricing claims.

const ACCESS_INTERNAL = "Shared in the club GitHub organization";
const ACCESS_EXTERNAL = "Check the provider's site for current access and pricing";

type Seed = Omit<Tool, "profileSource" | "sample" | "access"> & { access?: string };

const internal: Seed[] = [
  {
    id: "filinglens",
    name: "FilingLens",
    origin: "internal",
    developer: "Priya Raman",
    developerNote: "Junior analyst, technology sector team",
    category: "Filings and financials",
    functions: ["sec-filings", "risk-analysis", "financial-statements"],
    tags: ["10-K", "10-Q", "risk factors", "MD&A"],
    description:
      "Reads a company's 10-K or 10-Q and pulls out the reported financial figures, management's discussion of results, and the risk factors, each linked to the section it came from.",
    capabilities: [
      "Extracts income statement, balance sheet and cash flow figures from 10-K and 10-Q filings",
      "Summarizes the MD&A section by business segment",
      "Lists risk factors and flags ones that are new compared with the prior filing",
      "Cites the filing section for each extracted item",
    ],
    useCases: [
      "First read of a company before starting coverage",
      "Checking what changed in the latest 10-Q",
      "Building the risk section of a research report",
    ],
    inputs: ["Ticker symbol or a 10-K/10-Q PDF", "Fiscal period"],
    outputs: [
      "Table of reported financial figures (CSV)",
      "MD&A summary by segment",
      "Risk factor list with new items flagged",
    ],
    limitations: [
      "US filers only; does not handle 20-F or 40-F filings",
      "Figures in footnotes and exhibits can be missed",
      "Does not adjust for non-GAAP measures",
    ],
    example: {
      input: "NVDA, fiscal year 2026 10-K",
      output:
        "Revenue, gross margin and operating income by segment; a five-point MD&A summary; 14 risk factors with 2 marked as new.",
    },
    createdAt: "2026-09-08",
  },
  {
    id: "tenk-digest",
    name: "10-K Digest",
    origin: "internal",
    developer: "Marcus Oyelaran",
    developerNote: "Sophomore analyst, consumer sector team",
    category: "Filings and financials",
    functions: ["sec-filings", "company-profile", "risk-analysis"],
    tags: ["10-K", "annual report", "summary"],
    description:
      "Turns an annual report into a two-page plain-language brief covering the business model, segments, strategy, and the main risks management discloses.",
    capabilities: [
      "Summarizes the business description and segment structure from a 10-K",
      "Condenses risk factors into the five to eight most material themes",
      "Explains management's stated strategy and capital allocation priorities",
      "Produces a two-page brief for readers new to the company",
    ],
    useCases: [
      "Getting up to speed on an unfamiliar company",
      "Preparing background for a sector meeting",
    ],
    inputs: ["10-K PDF or EDGAR link"],
    outputs: ["Two-page company brief (Markdown)", "Grouped list of risk themes"],
    limitations: [
      "Annual reports only; not built for 10-Q or 8-K filings",
      "Does not extract financial tables",
      "Summaries leave out detail a full read would catch",
    ],
    example: {
      input: "Costco FY2026 10-K (EDGAR link)",
      output:
        "A two-page brief: membership model, segments, expansion strategy, and six grouped risk themes.",
    },
    createdAt: "2026-09-19",
  },
  {
    id: "statementscout",
    name: "StatementScout",
    origin: "internal",
    developer: "Hannah Lindqvist",
    developerNote: "Senior analyst, industrials sector team",
    category: "Filings and financials",
    functions: ["financial-statements", "sec-filings"],
    tags: ["financial statements", "multi-year", "footnotes"],
    description:
      "A research assistant for the three financial statements. It builds multi-year statement tables from filings and answers questions about line items, with the footnote that explains each one.",
    capabilities: [
      "Builds five-year income statement, balance sheet and cash flow tables from 10-K filings",
      "Answers questions about specific line items and accounting policies",
      "Links each line item to the related footnote",
      "Flags restatements and changes in segment reporting",
    ],
    useCases: [
      "Building the historical section of a financial model",
      "Understanding an unusual line item",
      "Checking revenue recognition policy",
    ],
    inputs: ["Ticker symbol", "Number of fiscal years", "Optional question about a line item"],
    outputs: ["Multi-year statement tables (Excel)", "Answers with footnote references"],
    limitations: [
      "Relies on 10-K filings, so the most recent quarter may be missing",
      "Banks and insurers use different statement formats and are not supported",
      "Does not forecast",
    ],
    example: {
      input: "DE, 5 years, \"What drives the change in financial services receivables?\"",
      output:
        "Five-year statement tables in Excel and a short answer citing the receivables footnote.",
    },
    createdAt: "2026-10-02",
  },
  {
    id: "ratiobench",
    name: "RatioBench",
    origin: "internal",
    developer: "Diego Fuentes",
    developerNote: "Junior analyst, financials sector team",
    category: "Filings and financials",
    functions: ["financial-statements"],
    tags: ["ratios", "margins", "trend analysis"],
    description:
      "Calculates profitability, liquidity, leverage and efficiency ratios from statement data and explains which trends stand out over time.",
    capabilities: [
      "Calculates margin, return, liquidity, leverage and efficiency ratios",
      "Charts ratio trends over multiple years",
      "Writes a short commentary on the largest changes",
      "Runs a DuPont breakdown of return on equity",
    ],
    useCases: [
      "Assessing financial performance and quality",
      "Spotting margin or leverage trends before a pitch",
    ],
    inputs: ["Multi-year financial statement tables (Excel or CSV)"],
    outputs: ["Ratio table", "Trend charts", "One-paragraph commentary"],
    limitations: [
      "Needs statement data as input; does not read filings itself",
      "Does not compare against peer companies",
      "Commentary describes trends and does not explain their causes",
    ],
    example: {
      input: "Five-year statement tables for Deere",
      output: "24 ratios by year, four charts, and commentary on margin expansion and leverage.",
    },
    createdAt: "2026-10-11",
  },
  {
    id: "dcf-copilot",
    name: "DCF Copilot",
    origin: "internal",
    developer: "Wei Zhang",
    developerNote: "Senior analyst, technology sector team",
    category: "Valuation",
    functions: ["dcf-valuation"],
    tags: ["DCF", "WACC", "sensitivity"],
    description:
      "Guides an analyst through a discounted cash flow model: it proposes forecast assumptions from historical data, calculates WACC, and builds the valuation with sensitivity tables.",
    capabilities: [
      "Proposes revenue, margin and reinvestment assumptions from historical statements",
      "Calculates WACC from user-supplied inputs",
      "Builds a five-to-ten-year DCF with terminal value",
      "Generates sensitivity tables for growth and discount rate",
    ],
    useCases: [
      "Building an intrinsic value estimate for a pitch",
      "Testing how assumptions change the valuation",
    ],
    inputs: [
      "Multi-year financial statement tables",
      "Risk-free rate, equity risk premium and beta",
      "Analyst overrides for key assumptions",
    ],
    outputs: ["DCF model (Excel)", "Sensitivity tables", "Assumption log"],
    limitations: [
      "Assumptions are starting points that the analyst must review",
      "Not suited to financial companies or early-stage firms without positive cash flow",
      "Does not source market inputs such as beta",
    ],
    example: {
      input: "Five-year statements for NVIDIA, risk-free rate 4.2%, ERP 4.6%, beta 1.6",
      output: "A ten-year DCF in Excel with a growth and discount-rate sensitivity grid.",
    },
    createdAt: "2026-09-27",
  },
  {
    id: "compsheet",
    name: "CompSheet",
    origin: "internal",
    developer: "Aisha Karim",
    developerNote: "Junior analyst, healthcare sector team",
    category: "Valuation",
    functions: ["comparable-companies", "market-data"],
    tags: ["comps", "multiples", "peer group"],
    description:
      "Builds a comparable-company table: suggests a peer group, lays out trading multiples for each peer, and shows where the target sits in the range.",
    capabilities: [
      "Suggests a peer group from industry classification and business description",
      "Lays out EV/EBITDA, P/E, EV/Sales and growth for each peer",
      "Calculates median and quartile multiples",
      "Shows the implied value range for the target company",
    ],
    useCases: [
      "Relative valuation for a stock pitch",
      "Sanity-checking a DCF against market multiples",
    ],
    inputs: ["Target ticker", "Optional list of peers", "Market data export (CSV)"],
    outputs: ["Comparable-company table (Excel)", "Implied valuation range"],
    limitations: [
      "Market data must be supplied as an export; the tool has no live data feed",
      "Peer suggestions need analyst judgment",
      "Does not adjust multiples for one-off items",
    ],
    example: {
      input: "Target AMD, peers NVDA, INTC, QCOM, AVGO, with a market data CSV",
      output: "A comps table with median multiples and an implied value range for AMD.",
    },
    createdAt: "2026-10-05",
  },
  {
    id: "valuationbridge",
    name: "ValuationBridge",
    origin: "internal",
    developer: "Tomás Ferreira",
    developerNote: "Senior analyst, energy sector team",
    category: "Valuation",
    functions: ["dcf-valuation", "comparable-companies"],
    tags: ["football field", "valuation summary", "price target"],
    description:
      "Combines the results of a DCF and a comparable-company analysis into one valuation summary with a football-field chart and a reasoned price target range.",
    capabilities: [
      "Imports DCF and comparable-company outputs",
      "Runs a simplified DCF and multiples check when no model is supplied",
      "Draws a football-field chart across valuation methods",
      "Writes a short explanation of the price target range",
    ],
    useCases: [
      "Summarizing valuation for a pitch slide",
      "Reconciling a DCF with market multiples",
    ],
    inputs: ["DCF model output", "Comparable-company table", "Current share price"],
    outputs: ["Football-field chart", "Price target range with explanation"],
    limitations: [
      "Its built-in DCF is simplified and less detailed than a full model",
      "Weights between methods are set by the analyst",
      "Chart export is PNG only",
    ],
    example: {
      input: "DCF Copilot output and CompSheet table for NVIDIA, share price",
      output: "A football-field chart and a two-paragraph explanation of the target range.",
    },
    createdAt: "2026-10-20",
  },
  {
    id: "moatmap",
    name: "MoatMap",
    origin: "internal",
    developer: "Sofia Bianchi",
    developerNote: "Junior analyst, consumer sector team",
    category: "Competitive and market research",
    functions: ["competitive-landscape", "company-profile"],
    tags: ["competitors", "moat", "positioning"],
    description:
      "Maps a company's competitors and assesses its competitive advantages using a structured framework, with the evidence behind each point.",
    capabilities: [
      "Identifies direct and indirect competitors from filings and company descriptions",
      "Compares competitors on products, scale and stated strategy",
      "Assesses sources of competitive advantage against a moat framework",
      "Lists the evidence and source for each claim",
    ],
    useCases: [
      "Competitive section of a stock pitch",
      "Judging how durable a company's margins are",
    ],
    inputs: ["Company name or ticker", "Optional competitor list", "Company filings or research notes"],
    outputs: ["Competitor comparison table", "Moat assessment (Markdown)"],
    limitations: [
      "Private competitors with little public information are covered thinly",
      "Does not estimate market share without supplied data",
      "Assessments are qualitative",
    ],
    example: {
      input: "NVIDIA, with its latest 10-K",
      output:
        "A table comparing five competitors and an assessment of switching costs, scale and ecosystem advantages.",
    },
    createdAt: "2026-10-14",
  },
  {
    id: "sectorpulse",
    name: "SectorPulse",
    origin: "internal",
    developer: "Jamal Whitfield",
    developerNote: "Sector head, industrials",
    category: "Competitive and market research",
    functions: ["industry-research", "competitive-landscape"],
    tags: ["industry", "market size", "trends"],
    description:
      "Writes an industry brief from documents the analyst supplies: market structure, growth drivers, main players, and the trends that matter for the next few years.",
    capabilities: [
      "Summarizes industry structure and value chain from supplied reports",
      "Outlines growth drivers and headwinds",
      "Lists the main players and how they are positioned",
      "Compiles market size figures with their sources",
    ],
    useCases: [
      "Industry overview for a sector meeting",
      "Background for a top-down investment idea",
    ],
    inputs: ["Industry name", "Industry reports, filings or articles (PDF)"],
    outputs: ["Industry brief (Markdown)", "Table of main players"],
    limitations: [
      "Only as current as the documents supplied",
      "Does not search the web for new sources",
      "Market size figures are quoted, not independently estimated",
    ],
    example: {
      input: "Semiconductors, with three industry reports",
      output: "A four-page brief on structure, drivers, main players and cited market size figures.",
    },
    createdAt: "2026-09-30",
  },
  {
    id: "callnotes",
    name: "CallNotes",
    origin: "internal",
    developer: "Elena Petrova",
    developerNote: "Junior analyst, technology sector team",
    category: "Earnings and news",
    functions: ["earnings-calls"],
    tags: ["earnings call", "transcript", "Q&A"],
    description:
      "Summarizes an earnings call transcript into the key results, management's main messages, and the most important analyst questions with the answers given.",
    capabilities: [
      "Summarizes prepared remarks into key results and messages",
      "Extracts the most significant analyst questions and management answers",
      "Notes changes in tone compared with the prior call when both are supplied",
      "Lists figures and guidance mentioned on the call",
    ],
    useCases: [
      "Catching up on a quarter's results",
      "Preparing an earnings update for the club",
    ],
    inputs: ["Earnings call transcript (text or PDF)", "Optional prior-quarter transcript"],
    outputs: ["One-page call summary", "Q&A highlights", "List of guidance figures"],
    limitations: [
      "Needs a transcript; does not transcribe audio",
      "Tone comparison is qualitative",
      "Figures should be checked against the press release",
    ],
    example: {
      input: "NVIDIA Q3 FY2027 call transcript",
      output: "A one-page summary, six Q&A highlights and the guidance figures mentioned.",
    },
    createdAt: "2026-10-08",
  },
  {
    id: "guidance-tracker",
    name: "Guidance Tracker",
    origin: "internal",
    developer: "Noah Abernathy",
    developerNote: "Sophomore analyst, healthcare sector team",
    category: "Earnings and news",
    functions: ["earnings-calls"],
    tags: ["guidance", "earnings call", "tracking"],
    description:
      "Follows management guidance across several earnings calls and shows how each target changed and whether the company met it.",
    capabilities: [
      "Extracts guidance figures from a series of earnings call transcripts",
      "Builds a timeline of how each guided metric changed",
      "Compares guidance with reported results",
      "Flags raised, lowered and withdrawn guidance",
    ],
    useCases: [
      "Judging management credibility",
      "Checking whether guidance has drifted over a year",
    ],
    inputs: ["Four or more earnings call transcripts", "Reported results for the same periods"],
    outputs: ["Guidance timeline table", "Met or missed record by metric"],
    limitations: [
      "Needs several quarters of transcripts to be useful",
      "Qualitative guidance is harder to track than numeric targets",
      "Does not summarize the rest of the call",
    ],
    example: {
      input: "Eight quarters of transcripts and results for a medical device company",
      output: "A timeline of revenue and margin guidance with a met or missed record.",
    },
    createdAt: "2026-10-26",
  },
  {
    id: "newssift",
    name: "NewsSift",
    origin: "internal",
    developer: "Ravi Deshmukh",
    developerNote: "Junior analyst, energy sector team",
    category: "Earnings and news",
    functions: ["news-analysis"],
    tags: ["news", "events", "sentiment"],
    description:
      "Sorts a batch of news articles about a company into themes, separates material events from noise, and summarizes what each event could mean for the investment case.",
    capabilities: [
      "Groups supplied news articles by theme",
      "Separates material company events from routine coverage",
      "Summarizes each material event in two or three sentences",
      "Tags items as potentially positive, negative or neutral for the investment case",
    ],
    useCases: [
      "Weekly news review for a covered company",
      "Checking recent events before a pitch",
    ],
    inputs: ["News articles or links (up to 30)", "Company name"],
    outputs: ["Themed news digest", "List of material events with tags"],
    limitations: [
      "Works on supplied articles; does not monitor news continuously",
      "Paywalled links cannot be read",
      "Tags are judgments, not predictions of price moves",
    ],
    example: {
      input: "22 articles about an oil major from the past two weeks",
      output: "A digest in four themes and five material events with tags.",
    },
    createdAt: "2026-11-01",
  },
  {
    id: "thesisforge",
    name: "ThesisForge",
    origin: "internal",
    developer: "Chloe Nakamura",
    developerNote: "Portfolio manager",
    category: "Thesis and pitch",
    functions: ["thesis-development", "risk-analysis"],
    tags: ["thesis", "bull and bear", "catalysts"],
    description:
      "Helps an analyst turn research into an investment thesis: three to four thesis points, the bull and bear cases, catalysts, and the risks that would break the thesis.",
    capabilities: [
      "Drafts three to four thesis points from the analyst's research notes",
      "Writes bull, base and bear cases",
      "Lists catalysts with rough timing",
      "Identifies the key risks and what evidence would disprove the thesis",
    ],
    useCases: [
      "Structuring an idea before writing a pitch",
      "Stress-testing a thesis with the bear case",
    ],
    inputs: ["Research notes and financial summary", "Valuation summary", "Analyst's initial view"],
    outputs: ["Thesis outline (Markdown)", "Bull, base and bear cases", "Risk and catalyst list"],
    limitations: [
      "Only as good as the research supplied; it does not gather new facts",
      "Does not produce slides or a formatted memo",
      "Catalyst timing is indicative",
    ],
    example: {
      input: "Research notes, valuation range and a long view on NVIDIA",
      output: "Four thesis points, three scenarios, five catalysts and four thesis-breaking risks.",
    },
    createdAt: "2026-10-17",
  },
  {
    id: "memodraft",
    name: "MemoDraft",
    origin: "internal",
    developer: "Oluwaseun Adeyemi",
    developerNote: "Senior analyst, financials sector team",
    category: "Thesis and pitch",
    functions: ["memo-drafting", "thesis-development"],
    tags: ["investment memo", "write-up", "template"],
    description:
      "Drafts a written investment memo in the club's template from an analyst's thesis, financial summary and valuation, with each section ready for editing.",
    capabilities: [
      "Fills the club's investment memo template section by section",
      "Writes the thesis summary, business overview, valuation and risk sections",
      "Keeps figures consistent across sections",
      "Marks statements that need a source",
    ],
    useCases: [
      "Writing the memo that goes to the investment committee",
      "Turning a thesis outline into a full write-up",
    ],
    inputs: ["Thesis outline", "Financial summary", "Valuation summary"],
    outputs: ["Draft investment memo (Word)", "List of statements needing sources"],
    limitations: [
      "Produces a written memo, not presentation slides",
      "Does not verify facts in the inputs",
      "Template is specific to the club",
    ],
    example: {
      input: "ThesisForge outline and valuation summary for a regional bank",
      output: "A six-page draft memo with 9 statements marked as needing sources.",
    },
    createdAt: "2026-10-29",
  },
  {
    id: "pitchcraft",
    name: "PitchCraft",
    origin: "internal",
    developer: "Isabel Moreau",
    developerNote: "Sophomore analyst, technology sector team",
    category: "Thesis and pitch",
    functions: ["pitch-generation", "memo-drafting"],
    tags: ["stock pitch", "slides", "presentation"],
    description:
      "Turns finished research into a stock pitch: a slide-by-slide outline with headline messages, suggested charts, speaker notes, and likely questions from the audience.",
    capabilities: [
      "Creates a slide-by-slide stock pitch outline",
      "Writes a headline message for each slide",
      "Suggests charts and exhibits from the supplied analysis",
      "Drafts speaker notes and likely audience questions",
    ],
    useCases: [
      "Preparing a pitch for a club meeting or stock pitch competition",
      "Rehearsing answers to likely questions",
    ],
    inputs: ["Thesis outline or investment memo", "Valuation summary", "Key charts or tables"],
    outputs: ["Pitch outline (PowerPoint outline or Markdown)", "Speaker notes", "Question list"],
    limitations: [
      "Outputs an outline and notes, not designed slides",
      "Does not check the underlying analysis",
      "Works best with a finished thesis",
    ],
    example: {
      input: "ThesisForge outline and ValuationBridge summary for NVIDIA",
      output: "A 12-slide outline with headlines, chart suggestions, notes and ten likely questions.",
    },
    createdAt: "2026-11-06",
  },
];

const external: Seed[] = [
  {
    id: "sec-edgar",
    name: "SEC EDGAR full-text search",
    origin: "external",
    developer: "U.S. Securities and Exchange Commission",
    url: "https://www.sec.gov/edgar/search/",
    category: "Data sources",
    functions: ["sec-filings"],
    tags: ["filings", "primary source"],
    description:
      "The SEC's search tool for electronic company filings, searchable by keyword, company or person, form type and filing date.",
    capabilities: [
      "Searches the text of electronic SEC filings",
      "Filters by company, form type and filing date",
      "Provides the original filing documents",
    ],
    useCases: ["Finding the 10-K, 10-Q or 8-K to feed into a filing analysis tool"],
    inputs: ["Company name, ticker or keyword"],
    outputs: ["Links to original filings"],
    limitations: ["Provides documents only; it does not summarize or analyze them"],
    access: "Public website run by the SEC",
    createdAt: "2026-09-01",
  },
  {
    id: "fred",
    name: "FRED",
    origin: "external",
    developer: "Federal Reserve Bank of St. Louis",
    url: "https://fred.stlouisfed.org/",
    category: "Data sources",
    functions: ["macro-data"],
    tags: ["economic data", "interest rates"],
    description:
      "Federal Reserve Economic Data: a site for downloading, graphing and tracking economic time series.",
    capabilities: [
      "Provides economic time series such as interest rates, inflation and GDP",
      "Graphs and downloads series",
    ],
    useCases: ["Sourcing a risk-free rate for a valuation", "Macro context for an industry view"],
    inputs: ["Series name or keyword"],
    outputs: ["Time series data and charts"],
    limitations: ["Macroeconomic data only; no company-level data"],
    access: "Public website run by the Federal Reserve Bank of St. Louis",
    createdAt: "2026-09-01",
  },
  {
    id: "damodaran-online",
    name: "Damodaran Online",
    origin: "external",
    developer: "Aswath Damodaran, NYU Stern",
    url: "https://pages.stern.nyu.edu/~adamodar/",
    category: "Data sources",
    functions: ["dcf-valuation", "comparable-companies"],
    tags: ["valuation data", "reference"],
    description:
      "Professor Aswath Damodaran's site, widely used as a valuation reference for inputs such as equity risk premiums and industry averages.",
    capabilities: [
      "Reference material on valuation methods",
      "Reference data used for valuation inputs, such as risk premiums and industry averages",
    ],
    useCases: ["Sourcing an equity risk premium or industry benchmark for a DCF"],
    inputs: ["None; browse by topic"],
    outputs: ["Reference data and teaching material"],
    limitations: [
      "Reference data is updated periodically, so check the date of any figure",
      "Not an AI tool; nothing is tailored to a specific company",
    ],
    createdAt: "2026-09-01",
  },
  {
    id: "yahoo-finance",
    name: "Yahoo Finance",
    origin: "external",
    developer: "Yahoo",
    url: "https://finance.yahoo.com/",
    category: "Data sources",
    functions: ["market-data", "news-analysis"],
    tags: ["prices", "quotes", "news"],
    description:
      "A financial website with share prices, company statistics and news headlines for listed companies.",
    capabilities: [
      "Shows share prices and trading statistics for listed companies",
      "Lists recent news headlines by company",
    ],
    useCases: ["Looking up a current share price or peer multiples", "Collecting recent headlines"],
    inputs: ["Ticker symbol"],
    outputs: ["Quotes, statistics and news links"],
    limitations: ["Data should be checked against filings before it is used in a model"],
    createdAt: "2026-09-01",
  },
  {
    id: "perplexity",
    name: "Perplexity",
    origin: "external",
    developer: "Perplexity AI",
    url: "https://www.perplexity.ai/",
    category: "General AI assistants",
    functions: ["company-profile", "competitive-landscape", "industry-research", "general-assistant"],
    tags: ["web research", "cited answers"],
    description:
      "An AI answer engine that searches the web and responds with cited sources, useful for open-ended research questions.",
    capabilities: [
      "Answers research questions using web search",
      "Cites the sources behind its answers",
    ],
    useCases: [
      "Researching competitors and recent industry developments",
      "Finding sources to read in full",
    ],
    inputs: ["A research question"],
    outputs: ["Answer with source links"],
    limitations: [
      "Answers can be wrong or out of date, so read the cited sources",
      "Not specific to investment research",
    ],
    createdAt: "2026-09-01",
  },
  {
    id: "gemini-notebook",
    name: "Gemini Notebook",
    origin: "external",
    developer: "Google",
    url: "https://notebook.google/",
    category: "General AI assistants",
    functions: ["document-qa", "general-assistant"],
    tags: ["document Q&A", "source-grounded"],
    description:
      "Google's AI research tool that works from sources you upload, helping you understand and reorganize that material.",
    capabilities: [
      "Answers questions based on documents you upload",
      "Summarizes and reorganizes uploaded material",
    ],
    useCases: ["Questioning a set of filings, transcripts or industry reports"],
    inputs: ["Uploaded documents"],
    outputs: ["Answers and summaries based on the uploads"],
    limitations: ["Works from what you upload; check important figures against the source"],
    createdAt: "2026-09-01",
  },
  {
    id: "claude",
    name: "Claude",
    origin: "external",
    developer: "Anthropic",
    url: "https://claude.ai/",
    category: "General AI assistants",
    functions: ["general-assistant", "document-qa", "memo-drafting"],
    tags: ["AI assistant", "writing", "analysis"],
    description:
      "A general-purpose AI assistant for analysis, writing and working through documents.",
    capabilities: [
      "Analyzes and summarizes documents you provide",
      "Drafts and edits written work",
      "Helps reason through analysis step by step",
    ],
    useCases: ["Editing a memo draft", "Working through a document no club tool covers"],
    inputs: ["A prompt, with optional documents"],
    outputs: ["Written responses"],
    limitations: [
      "General-purpose, so it has none of the club's templates or conventions built in",
      "Check facts and figures against primary sources",
    ],
    createdAt: "2026-09-01",
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    origin: "external",
    developer: "OpenAI",
    url: "https://chatgpt.com/",
    category: "General AI assistants",
    functions: ["general-assistant", "document-qa"],
    tags: ["AI assistant", "writing", "analysis"],
    description:
      "A general-purpose AI assistant for answering questions, analysis and drafting.",
    capabilities: [
      "Answers questions and explains concepts",
      "Drafts and edits written work",
      "Works with documents you provide",
    ],
    useCases: ["Explaining an accounting concept", "A second draft of a written section"],
    inputs: ["A prompt, with optional documents"],
    outputs: ["Written responses"],
    limitations: [
      "General-purpose, so it has none of the club's templates or conventions built in",
      "Check facts and figures against primary sources",
    ],
    createdAt: "2026-09-01",
  },
];

export const SEED_TOOLS: Tool[] = [...internal, ...external].map((t) => ({
  ...t,
  access: t.access ?? (t.origin === "internal" ? ACCESS_INTERNAL : ACCESS_EXTERNAL),
  profileSource: "sample",
  sample: true,
}));

/** Documentation a student might paste in. Used by the "Load a sample README" button. */
export const SAMPLE_README = `# ProxyReader

ProxyReader reads a company's proxy statement (DEF 14A) alongside its 10-K and summarizes executive compensation, board composition, and governance risks that an analyst should know before pitching the stock.

Built by Layla Hassan for the governance checklist in our stock pitches.

## Features
- Extracts the executive compensation table and pay mix from DEF 14A filings
- Summarizes how incentive pay is tied to performance targets
- Lists board members with tenure, independence and committee roles
- Flags governance risk factors such as dual-class shares and related-party transactions
- Cites the filing section for each finding

## Use cases
- Completing the governance section of a stock pitch
- Checking whether management incentives match shareholder interests

## Inputs
- Ticker symbol or a DEF 14A PDF
- Optional 10-K for related-party disclosures

## Outputs
- Executive compensation summary table
- Board composition table
- Governance risk checklist with filing references

## Limitations
- US filers only
- Does not compare pay against peer companies
- Older proxy statements with scanned pages are not supported
`;
