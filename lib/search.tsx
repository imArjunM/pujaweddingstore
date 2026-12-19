import type { SearchEntry } from "@/lib/content";

const SYN: [RegExp, string][] = [
  [/pooja/g, "puja"],
  [/aarti/g, "arti"],
  [/jewelry/g, "jewellery"],
  [/deepavali/g, "diwali"],
  [/ganpati|ganesha/g, "ganesh"],
  [/idols?/g, "murti"],
  [/mala\b/g, "garland"],
];
const norm = (s: string) => SYN.reduce((acc, [re, to]) => acc.replace(re, to), s.toLowerCase().normalize("NFKD").replace(/[^\w\s]/g, " "));

export function runSearch(index: SearchEntry[], query: string) {
  const q = norm(query).trim();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  return index
    .map((e) => {
      const title = norm(e.title);
      const hay = `${title} ${norm(e.text)} ${norm(e.keywords)} ${norm(e.type)}`;
      const words = hay.split(/\s+/);
      let score = 0;
      for (const t of terms) {
        if (!words.some((w) => w.startsWith(t))) return { e, score: 0 };
        if (title.startsWith(t)) score += 8;
        else if (title.split(" ").some((w) => w.startsWith(t))) score += 6;
        else if (title.includes(t)) score += 4;
        else if (norm(e.keywords).includes(t)) score += 3;
        else score += 1;
      }
      if (e.type === "Product") score += 0.5;
      return { e, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.e);
}

export function Highlight({ text, query }: { text: string; query: string }) {
  const terms = query.trim().split(/\s+/).filter((t) => t.length > 1).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!terms.length) return <>{text}</>;
  const parts = text.split(new RegExp(`(${terms.join("|")})`, "gi"));
  return (
    <>
      {parts.map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : <span key={i}>{p}</span>))}
    </>
  );
}
