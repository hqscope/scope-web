export type SearchEntry = {
  title: string;
  href: string;
  group: "Pages" | "Sites" | "Downloads" | "Docs" | "News";
  keywords?: string;
  text?: string;
};

function normalize(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/\p{Mark}/gu, "").replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

function phraseScore(query: string, title: string, path: string, keywords: string) {
  if (title === query || path === query) return 120;
  if (title.startsWith(query)) return 60;
  if (title.includes(query)) return 40;
  if (keywords.includes(query)) return 15;
  return 0;
}

export function prepareSearch(entries: SearchEntry[]) {
  const index = entries.map((entry) => ({
    entry,
    title: normalize(entry.title),
    path: normalize(entry.href.replace(/^https?:\/\/(?:www\.)?/, "")),
    site: entry.href.startsWith("https:") ? new URL(entry.href).hostname.split(".")[0] : "",
    keywords: normalize(entry.group + " " + (entry.keywords ?? "")),
    content: normalize(entry.text ?? ""),
  }));

  return (value: string, group?: SearchEntry["group"]) => {
    const query = normalize(value.trim().replace(/^https?:\/\//i, "").replace(/^(?:www\.)?canvascope\.org\/(?=.)/i, ""));
    const terms = query.split(" ");
    const matches: { entry: SearchEntry; score: number }[] = [];
    for (const {entry, title, path, keywords, content, site} of index) {
      if (group && group !== entry.group) continue;
      if (!query) {
        matches.push({entry, score: 0});
        continue;
      }

      let score = phraseScore(query, title, path, keywords);
      if (entry.group === "Sites" && site === query && !["blog", "research", "lectra"].includes(site)) score += 95;
      if (entry.group === "Downloads" && !entry.href.startsWith("/brand/")) score += 32;
      if (entry.href === "/" && ["canvascope","canvascope org","scope","home"].includes(query)) score += 120;
      for (const term of terms) {
        if (title.includes(term)) score += 15;
        else if (path.includes(term)) score += 10;
        else if (keywords.includes(term)) score += 8;
        else if (content.includes(term)) score += 1;
        else {
          score = 0;
          break;
        }
      }
      if (score) matches.push({entry, score});
    }
    return matches.sort((a, b) => b.score - a.score).map(({entry}) => entry);
  };
}
