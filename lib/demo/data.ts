/**
 * Sample catalogue for the prototype (NEXT_PUBLIC_DEMO_MODE=1). Products, prices and stock are
 * illustrative only — the real catalogue lives in the API. Collections, services and journal
 * guides come from the built-in copy in lib/content.ts so the prototype matches production.
 */
import * as content from "@/lib/content";
import type {
  ArticleDetail,
  CatalogSection,
  CategoryRef,
  CategorySummary,
  EventServiceSummary,
  ProductDetail,
  ProductSummary,
  ProductVariant,
} from "@/lib/types";

const img = (key: string) => `/images/${key}-1280.webp`;

// ── Collections ──
const SECTIONS: [CatalogSection, content.Collection[]][] = [
  ["puja", content.pujaCategories],
  ["wedding", content.weddingCategories],
  ["occasions", content.occasions],
];

const COLLECTION_IMAGE: Record<string, string> = {
  murti: "ganesh",
  "pooja-utensils": "diya-brass",
  "pooja-samagri": "puja-thali",
  "brass-statues": "kuber",
  mandir: "temple-prayer",
  "wedding-garlands": "marigold-garlands",
  "fresh-flowers": "marigold-garlands",
  "wedding-accessories": "wedding-hands",
  diwali: "diwali-diyas",
  "ganesh-chaturthi": "ganesh",
};

const SERVICE_IMAGE: Record<string, string> = {
  "mandap-decoration": "mandap",
  "wedding-planning": "wedding-pheras",
  "floral-decoration": "marigold-garlands",
  "religious-events": "temple-prayer",
  "wedding-events": "wedding-hands",
};

type P = {
  name: string;
  slug: string;
  cat: string;
  occ?: string[];
  price: number | number[];
  was?: number;
  options?: string[];
  stock?: number | number[];
  image?: string;
  featured?: boolean;
  inStore?: boolean;
  text: string;
};

/** name · category · price(s) · stock — 32 sample pieces across every section. */
const RAW: P[] = [
  // Puja
  { name: "Ganesh Murti, brass (Ganpati)", slug: "ganesh-murti-brass", cat: "murti", occ: ["ganesh-chaturthi", "diwali"], price: [44.99, 79.99, 139.0], options: ['6" tall', '9" tall', '12" tall'], stock: [12, 6, 2], image: "ganesh", featured: true, text: "Hand-finished brass Ganesh seated on a lotus base. A calm, traditional form for the home mandir, and the first murti many families bring home." },
  { name: "Lakshmi Murti, brass", slug: "lakshmi-murti-brass", cat: "murti", occ: ["diwali"], price: [39.99, 69.99], options: ['5" tall', '8" tall'], stock: [8, 4], text: "Goddess Lakshmi seated on a lotus, cast in brass with a warm antique finish. Often placed beside Ganesh for Diwali puja." },
  { name: "Kuber Murti, brass", slug: "kuber-murti-brass", cat: "brass-statues", occ: ["diwali"], price: 54.99, stock: 5, image: "kuber", text: "Kuber, the keeper of wealth, in polished brass. A traditional gift for a new home or business." },
  { name: "Radha Krishna Murti, marble finish", slug: "radha-krishna-murti", cat: "murti", occ: ["janmashtami"], price: 89.0, stock: 3, text: "Radha and Krishna together on a single base, hand-painted marble finish with gold details." },
  { name: "Teak Home Mandir with Dome", slug: "teak-home-mandir", cat: "mandir", price: [329.0, 549.0], options: ['24" wide', '36" wide'], stock: [2, 1], image: "temple-prayer", featured: true, inStore: true, text: "Solid teak mandir with a carved dome, bells and a drawer for samagri. Large pieces are sold in store so you can choose the finish in person; call to reserve." },
  { name: "Wall-mounted Mandir, white oak", slug: "wall-mandir-oak", cat: "mandir", price: 189.0, stock: 4, text: "A compact wall mandir for apartments, with a shelf for a diya and a backlit jaali panel." },
  { name: "Pooja Thali Set, brass (7 pieces)", slug: "pooja-thali-set-brass", cat: "pooja-utensils", occ: ["diwali", "karwa-chauth", "raksha-bandhan"], price: 34.99, was: 42.0, stock: 18, image: "puja-thali", featured: true, text: "Thali, diya, kalash, bell, incense holder and two katoris for kumkum and rice — everything for aarti on one plate." },
  { name: "Brass Diya Set (Deepak), set of 4", slug: "brass-diya-set", cat: "pooja-utensils", occ: ["diwali"], price: [18.99, 32.99], options: ["Small", "Large"], stock: [30, 3], image: "diya-brass", text: "Classic brass oil lamps with a deep bowl for ghee or oil. Polish with tamarind or lemon to bring back the shine." },
  { name: "Panch Aarti Diya, brass", slug: "panch-aarti-diya", cat: "pooja-utensils", price: 24.99, stock: 9, image: "lighting-diya", text: "Five-wick aarti lamp with a carved handle, used for evening aarti and festivals." },
  { name: "Copper Kalash with Coconut Stand", slug: "copper-kalash", cat: "pooja-utensils", occ: ["navratri"], price: 21.99, stock: 14, text: "Pure copper kalash for Navratri ghatasthapana and griha pravesh, with a matching stand for the coconut." },
  { name: "Havan Samagri, 500 g", slug: "havan-samagri-500g", cat: "pooja-samagri", price: 9.99, stock: 40, text: "A blend of herbs, resins and dried roots for havan, prepared to a traditional recipe." },
  { name: "Roli, Chawal & Moli Kit", slug: "roli-chawal-moli-kit", cat: "pooja-samagri", occ: ["raksha-bandhan", "karwa-chauth"], price: 6.49, stock: 60, text: "Kumkum, unbroken rice and sacred red thread in one small box — the basics for any puja." },
  { name: "Diwali Puja Kit (complete)", slug: "diwali-puja-kit", cat: "pooja-samagri", occ: ["diwali"], price: 49.99, was: 59.99, stock: 25, image: "diwali-diyas", featured: true, text: "Everything for Lakshmi-Ganesh puja in one box: samagri, diyas, cotton wicks, kumkum, kalawa, supari, coins and a step-by-step guide in English and Hindi." },
  { name: "Ganesh Chaturthi Puja Kit", slug: "ganesh-chaturthi-kit", cat: "pooja-samagri", occ: ["ganesh-chaturthi"], price: 39.99, stock: 0, text: "Durva grass, modak moulds, red flowers, janeu and the full samagri list for Ganpati sthapana. Back in stock before the festival." },
  { name: "Sandalwood Agarbatti, 100 sticks", slug: "sandalwood-agarbatti", cat: "pooja-samagri", price: 7.99, stock: 80, text: "Slow-burning hand-rolled incense with a soft sandalwood fragrance." },
  { name: "Fresh Mango Leaves (Aam Patta), bundle", slug: "mango-leaves", cat: "pooja-leaves", occ: ["navratri", "diwali"], price: 4.99, stock: 20, text: "Fresh mango leaves for toran and kalash, delivered within Brampton or picked up in store the same week." },
  { name: "Rudraksha Mala, 5 Mukhi (108 beads)", slug: "rudraksha-mala", cat: "rudraksha", price: 29.99, stock: 7, text: "Five-faced rudraksha beads strung on red thread, for japa and daily wear." },
  { name: "Vastu Pyramid Set, brass", slug: "vastu-pyramid", cat: "vastu-items", price: 26.0, stock: 5, text: "A set of nine brass pyramids for the home or office entrance." },
  { name: "Buddha Statue, meditation pose", slug: "buddha-statue", cat: "buddha-statues", price: 64.0, stock: 3, text: "A seated Buddha in antique bronze finish, 10 inches tall." },
  { name: "Car Dashboard Ganesh", slug: "car-ganesh", cat: "car-accessories", price: 12.99, stock: 22, text: "A small brass Ganesh with a non-slip base, for the car or desk." },
  // Wedding
  { name: "Jaimala, rose & tuberose (pair)", slug: "jaimala-rose-tuberose", cat: "wedding-garlands", price: [149.0, 229.0], options: ["Classic", "Grand"], stock: [6, 3], image: "marigold-garlands", featured: true, text: "Made to order from fresh roses and rajnigandha the day before the ceremony. Order at least five days ahead; pickup in Brampton or local delivery." },
  { name: "Marigold Garland (Genda Mala), 5 ft", slug: "marigold-garland", cat: "fresh-flowers", occ: ["diwali", "navratri"], price: 8.99, stock: 50, image: "marigold-garlands", text: "Fresh orange and yellow marigolds for doorways, mandaps and murtis." },
  { name: "Maiyan Set (Haldi Ceremony)", slug: "maiyan-set", cat: "wedding-accessories", price: 59.99, stock: 8, image: "wedding-hands", featured: true, text: "Decorated stool, chunni, haldi bowls and mauli for the maiyan ceremony." },
  { name: "Jaago Pot, decorated", slug: "jaago-pot", cat: "wedding-accessories", price: 79.0, stock: 4, text: "A brass gagar decorated with diyas and mirror work, carried for the jaago night before a Punjabi wedding." },
  { name: "Wedding Pagdi, safa with kalgi", slug: "wedding-pagdi", cat: "wedding-accessories", price: [69.0, 119.0], options: ["Pre-tied", "Tied on the day"], stock: [5, 2], text: "Silk safa with a matching kalgi brooch. Choose a pre-tied pagdi or have it tied by our team on the day." },
  { name: "Wedding Chura, red & ivory", slug: "wedding-chura", cat: "wedding-accessories", price: 54.99, stock: 6, text: "Traditional bridal chura in red and ivory, sized from 2.4 to 2.10." },
  { name: "Decorated Shagun Trays, set of 3", slug: "shagun-trays", cat: "wedding-accessories", price: 45.0, stock: 10, text: "Velvet and gota-patti trays for shagun, sagan and roka gifts." },
  { name: "Silver Kalash, 925 sterling", slug: "silver-kalash", cat: "100-silver-items", price: 389.0, stock: 2, inStore: true, text: "Hallmarked 925 silver kalash for weddings and griha pravesh. Silver is sold in store, by weight, at the day's rate." },
  { name: "Silver Coins, Lakshmi-Ganesh (10 g)", slug: "silver-coin-10g", cat: "100-silver-items", occ: ["diwali"], price: 39.0, stock: 15, text: "999 fine silver coin, a traditional Dhanteras and wedding gift." },
  { name: "Mithai Boxes, gold foil (pack of 25)", slug: "mithai-boxes", cat: "sweet-boxes", occ: ["diwali"], price: 37.5, stock: 20, text: "Rigid gift boxes with a gold-foil lotus, for wedding favours and Diwali gifts." },
  { name: "Rakhi Gift Set with Thali", slug: "rakhi-gift-set", cat: "handicrafts-items", occ: ["raksha-bandhan"], price: 19.99, stock: 0, text: "Two handmade rakhis, roli-chawal and a small decorated thali. Back for the next Raksha Bandhan." },
  { name: "Karwa Chauth Thali Set", slug: "karwa-chauth-thali", cat: "home-decor", occ: ["karwa-chauth"], price: 32.0, stock: 9, text: "Decorated thali, karwa, channi and diya for the evening puja." },
];

const RAW_CATS = new Map(SECTIONS.flatMap(([section, items]) => items.map((c) => [c.slug, { section, c }] as const)));

export const categories: CategorySummary[] = SECTIONS.flatMap(([section, items]) =>
  items.map((c, i) => ({
    id: `cat-${c.slug}`,
    name: c.title,
    slug: c.slug,
    section,
    description: c.description,
    keywords: c.keywords ?? "",
    sortOrder: (i + 1) * 10,
    image: COLLECTION_IMAGE[c.slug] ? img(COLLECTION_IMAGE[c.slug]) : null,
    productCount: RAW.filter((p) => p.cat === c.slug || p.occ?.includes(c.slug)).length,
  })),
);

const ref = (slug: string): CategoryRef => {
  const hit = RAW_CATS.get(slug)!;
  return { id: `cat-${slug}`, name: hit.c.title, slug, section: hit.section };
};

const list = <T,>(v: T | T[]) => (Array.isArray(v) ? v : [v]);

export const products: ProductDetail[] = RAW.map((p, i) => {
  const prices = list(p.price);
  const stocks = list(p.stock ?? 10);
  const names = p.options ?? ["Standard"];
  const variants: ProductVariant[] = names.map((name, v) => {
    const stock = stocks[v] ?? stocks[0];
    return {
      id: `${p.slug}-v${v + 1}`,
      sku: `PW-${String(i + 1).padStart(3, "0")}-${v + 1}`,
      name,
      attributes: (p.options ? { Option: name } : {}) as Record<string, string>,
      price: prices[v] ?? prices[0],
      compareAtPrice: v === 0 && p.was ? p.was : null,
      inStock: stock > 0,
      stockLeft: stock <= 5 ? stock : null,
      maxQuantity: Math.min(stock, 20),
      available: stock,
      image: null,
    };
  });
  const total = variants.reduce((s, v) => s + v.available, 0);
  return {
    id: `prod-${p.slug}`,
    name: p.name,
    slug: p.slug,
    description: p.text,
    images: p.image ? [img(p.image)] : [],
    category: ref(p.cat),
    occasions: (p.occ ?? []).map(ref),
    isFeatured: Boolean(p.featured),
    inStoreOnly: Boolean(p.inStore),
    minPrice: Math.min(...variants.map((v) => v.price)),
    maxPrice: Math.max(...variants.map((v) => v.price)),
    compareAtPrice: p.was ?? null,
    inStock: total > 0,
    lowStock: total > 0 && total <= 5,
    stockLeft: total > 0 && total <= 5 ? total : null,
    variantCount: variants.length,
    defaultVariant: { id: variants[0].id, name: variants[0].name, inStock: variants[0].inStock },
    variants,
  };
});

export const summary = ({ variants: _v, ...p }: ProductDetail): ProductSummary => p;

export const services: EventServiceSummary[] = content.services.map((s, i) => ({
  id: `svc-${s.slug}`,
  title: s.title,
  slug: s.slug,
  summary: s.description,
  description: null,
  priceNote: "Quotation after a short consultation — every celebration is different.",
  keywords: s.keywords ?? "",
  image: SERVICE_IMAGE[s.slug] ? img(SERVICE_IMAGE[s.slug]) : null,
  sortOrder: (i + 1) * 10,
}));

export const articles: ArticleDetail[] = content.articles.map((a, i) => ({
  id: `art-${a.slug}`,
  title: a.title,
  slug: a.slug,
  dek: a.dek,
  coverImage: null,
  readTimeMinutes: Number.parseInt(a.readTime, 10) || 3,
  tags: [],
  publishedAt: new Date(Date.UTC(2026, 9 + i, 12)).toISOString(),
  authorName: content.store.name,
  sections: a.body.map((b) => ({ heading: b.heading, text: b.text, list: b.list ?? [] })),
  related: a.related,
}));

// ── Store rules used by the cart and checkout ──
export const RULES = { shippingFlat: 15, freeShippingThreshold: 150, taxRate: 0.13, paymentTimeoutMinutes: 30, codProvinces: ["ON"] };
