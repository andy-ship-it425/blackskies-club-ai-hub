// Retrieves a public repository's README so the app never claims to have
// analyzed a GitHub link it could not read.

export interface ReadmeResult {
  retrieved: boolean;
  text?: string;
  reason?: string;
}

export async function fetchGithubReadme(url: string): Promise<ReadmeResult> {
  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return { retrieved: false, reason: "That is not a valid link." };
  }
  if (parsed.protocol !== "https:" || parsed.hostname.replace(/^www\./, "") !== "github.com") {
    return { retrieved: false, reason: "Only public github.com repository links can be read." };
  }
  const [owner, repo] = parsed.pathname.split("/").filter(Boolean);
  if (!owner || !repo) return { retrieved: false, reason: "The link needs an owner and a repository name." };

  try {
    const res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo.replace(/\.git$/, ""))}/readme`,
      {
        headers: { Accept: "application/vnd.github.raw", "User-Agent": "blackskies-ai-hub" },
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
      },
    );
    if (res.status === 404) return { retrieved: false, reason: "No public README was found at that repository." };
    if (!res.ok) return { retrieved: false, reason: `GitHub returned an error (${res.status}).` };
    const text = (await res.text()).slice(0, 30000);
    if (!text.trim()) return { retrieved: false, reason: "The README is empty." };
    return { retrieved: true, text };
  } catch {
    return { retrieved: false, reason: "GitHub could not be reached." };
  }
}
