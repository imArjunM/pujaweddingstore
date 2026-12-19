/** Store imagery. Files live in /public/images as {key}-{640|1280|1920}.webp */
export type MediaKey =
  | "puja-thali" | "temple-prayer" | "diya-brass" | "diwali-diyas" | "lighting-diya" | "ganesh" | "kuber"
  | "marigold-garlands" | "mandap" | "wedding-hands" | "wedding-pheras";

export const media: Record<MediaKey, { alt: string; position?: string; ratio: number }> = {
  "puja-thali": { alt: "Watercolour of a brass puja thali with kumkum, a kalash, jasmine garland and a lit diya before a temple arch", ratio: 1.5 },
  "temple-prayer": { alt: "Illustration of a woman in prayer, seated cross-legged inside a sunlit temple", position: "50% 35%", ratio: 1.33 },
  "diya-brass": { alt: "Engraved brass diya with a lit wick among marigold flowers", position: "55% 60%", ratio: 1.75 },
  "diwali-diyas": { alt: "Illustration of clay diyas on a rangoli with marigolds for Diwali", position: "50% 60%", ratio: 1.75 },
  "lighting-diya": { alt: "Illustration of a hand lighting a diya on a puja table lit by lanterns and marigolds", position: "50% 70%", ratio: 0.75 },
  ganesh: { alt: "Close-up of a hand-painted Ganesh murti", position: "58% 40%", ratio: 1.75 },
  kuber: { alt: "Close-up of an ornate deity statue in warm light", position: "50% 40%", ratio: 0.8 },
  "marigold-garlands": { alt: "Strings of marigold garlands hanging for a celebration", position: "45% 40%", ratio: 1.5 },
  mandap: { alt: "Watercolour of a wedding mandap draped in maroon and ivory with marigold and jasmine garlands", position: "60% 50%", ratio: 1.5 },
  "wedding-hands": { alt: "Watercolour of a bride and groom holding hands", position: "50% 45%", ratio: 1.33 },
  "wedding-pheras": { alt: "Illustration of a couple walking around the sacred fire during a wedding ceremony", position: "50% 55%", ratio: 1.78 },
};

/** Which image best represents each collection, occasion and service. Unlisted slugs use an illustration. */
export const slugMedia: Record<string, MediaKey> = {
  // Puja
  murti: "ganesh",
  mandir: "temple-prayer",
  "pooja-samagri": "puja-thali",
  "pooja-utensils": "diya-brass",
  "brass-statues": "kuber",
  // Wedding
  "wedding-garlands": "marigold-garlands",
  "fresh-flowers": "marigold-garlands",
  "home-decor": "diwali-diyas",
  "wedding-accessories": "wedding-hands",
  // Occasions
  diwali: "diwali-diyas",
  "ganesh-chaturthi": "ganesh",
  navratri: "lighting-diya",
  // Services
  "wedding-planning": "wedding-hands",
  "mandap-decoration": "mandap",
  "floral-decoration": "marigold-garlands",
  "home-decoration": "diwali-diyas",
  "religious-events": "lighting-diya",
  "wedding-events": "wedding-pheras",
  // Pages
  journal: "puja-thali",
  heritage: "temple-prayer",
};

/** Representative images for catalogue items (not photographs of the exact item). */
export const productMedia: Record<string, MediaKey> = {
  "marble-dust-lord-kuber": "kuber",
  "brass-finish-ganesh-lakshmi-for-temple-home-office-festival-diwali-9": "ganesh",
  "925-silver-arti-diya": "diya-brass",
};

export const articleMedia: Record<string, MediaKey> = {
  "puja-essentials-guide": "puja-thali",
  "preparing-for-wedding-ceremonies": "wedding-hands",
  "festival-calendar": "diwali-diyas",
};

export function mediaFor(slug?: string): MediaKey | undefined {
  if (!slug) return undefined;
  return productMedia[slug] ?? slugMedia[slug] ?? articleMedia[slug];
}
