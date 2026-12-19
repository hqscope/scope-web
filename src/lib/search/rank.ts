export type SearchEntry = {
  title: string;
  href: string;
  group: "Pages" | "Sites" | "Downloads" | "Docs" | "News";
  sectionOf?: string;
  aliases?: string[];
  keywords?: string;
  text?: string;
};

export function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{Mark}/gu, "")
    .replace(/[’']/g, "")
    .replace(/[^\p{Letter}\p{Number}]+/gu, " ")
    .trim();
}

function address(value: string) {
  return normalize(
    value
      .trim()
      .replace(/^(https?:\/\/)?(www\.)?/i, "")
      .replace(/^canvascope\.org\/(?=.)/i, ""),
  );
}

function phraseScore(query: string, title: string, path: string, keywords: string) {
  if (path === query || title === query) return 140;
  if (title.startsWith(query)) return 60;
  if (title.includes(query)) return 38;
  if (keywords.includes(query)) return 16;
  return 0;
}

export function prepareSearch(entries: SearchEntry[]) {
  const index = entries.map((entry) => {
    const url = new URL(entry.href, "https://canvascope.org");
    const home = url.pathname === "/" && !url.hash;
    return {
      entry,
      title: normalize(entry.title),
      path: address(entry.href === "/" ? url.hostname : entry.href),
      shortName: home
        ? url.hostname.split(".")[0]
        : normalize(url.pathname.split("/").at(-1) ?? ""),
      aliases: entry.aliases?.map(normalize),
      keywords: normalize(
        [entry.group, entry.keywords, entry.sectionOf, ...(entry.aliases ?? [])].join(" "),
      ),
      content: normalize(entry.text ?? ""),
    };
  });

  return (value: string, group?: SearchEntry["group"]) => {
    const query = address(value);
    if (!query) {
      return value.trim() ? [] : entries.filter((item) => !group || group === item.group);
    }
    const terms = [...new Set(query.split(" "))];
    const installing = terms.some((term) =>
      ["download", "downloads", "dmg", "store", "install", "add", "get"].includes(term),
    );
    const matches: { entry: SearchEntry; score: number }[] = [];

    for (const { entry, title, path, keywords, aliases, content, shortName } of index) {
      if (group && group !== entry.group) continue;

      let score = phraseScore(query, title, path, keywords);
      if (aliases?.includes(query)) score += 150;
      if (shortName === query && !entry.href.includes("#")) score += 65;
      if (installing && entry.group === "Downloads" && !entry.href.startsWith("/brand/"))
        score += 45;
      if (entry.group === "Pages" && !entry.href.includes("#")) score += 10;
      for (const term of terms) {
        if (title.includes(term)) score += 20;
        else if (path.includes(term)) score += 12;
        else if (keywords.includes(term)) score += 8;
        else if (content.includes(term)) score += 1;
        else {
          score = 0;
          break;
        }
      }
      if (score) matches.push({ entry, score });
    }
    return matches.sort((a, b) => b.score - a.score).map(({ entry }) => entry);
  };
}
