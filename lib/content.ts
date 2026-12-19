export type Section = "puja" | "wedding" | "occasions" | "services";
export type Collection = { title: string; slug: string; description: string; keywords?: string };
export type Product = {
  title: string;
  slug: string;
  category: string;
  categorySlug: string;
  href: string;
  note: string;
  keywords?: string;
};
export type Article = {
  title: string;
  slug: string;
  dek: string;
  readTime: string;
  related: { label: string; href: string }[];
  body: { heading: string; text: string; list?: string[] }[];
};

export const store = {
  name: "Puja & Wedding Store",
  tagline: "Traditions, Thoughtfully Celebrated.",
  address: "8907 The Gore Rd #14, Brampton, ON L6P 2L1, Canada",
  addressLines: ["8907 The Gore Rd #14", "Brampton, ON L6P 2L1", "Canada"],
  phone: "+1 647 978 7774",
  email: "pujaweddingstore@gmail.com",
  site: "https://pujaweddingstore.com",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=8907+The+Gore+Rd+%2314+Brampton+ON+L6P+2L1",
};

/** Standard WooCommerce endpoints on the official store (source of truth for accounts and orders). */
export const storeAccount = {
  home: `${store.site}/my-account/`,
  orders: `${store.site}/my-account/orders/`,
  addresses: `${store.site}/my-account/edit-address/`,
  details: `${store.site}/my-account/edit-account/`,
  lostPassword: `${store.site}/my-account/lost-password/`,
  cart: `${store.site}/cart/`,
};

export const pujaCategories: Collection[] = [
  { title: "Murtis & Idols", slug: "murti", description: "Sacred forms for the home altar and meaningful occasions.", keywords: "idol god goddess ganesh lakshmi krishna shiva statue" },
  { title: "Home Mandirs", slug: "mandir", description: "A considered place for prayer and daily devotion.", keywords: "temple altar wooden mandir shrine" },
  { title: "Pooja Samagri", slug: "pooja-samagri", description: "Ritual essentials for festivals, ceremonies and everyday worship.", keywords: "puja samagri kit havan incense agarbatti kumkum roli chawal camphor" },
  { title: "Pooja Utensils", slug: "pooja-utensils", description: "Traditional vessels and tools for the ritual table.", keywords: "thali diya lamp kalash lota bell arti aarti brass copper" },
  { title: "Pooja Leaves", slug: "pooja-leaves", description: "Traditional leaves and botanical essentials for observances.", keywords: "betel paan mango leaf tulsi bel" },
  { title: "Vastu Items", slug: "vastu-items", description: "Thoughtful details for home and sacred spaces.", keywords: "vastu yantra pyramid home energy" },
  { title: "Rudraksha", slug: "rudraksha", description: "A collection of devotional beads and accessories.", keywords: "mala beads japa rosary" },
  { title: "Buddha Statues", slug: "buddha-statues", description: "Sculptural forms in a range of traditional materials.", keywords: "buddha statue meditation" },
  { title: "Brass Statues", slug: "brass-statues", description: "Warm metalwork for home, altar and gifting.", keywords: "brass idol metal statue gift" },
  { title: "Gem Stones", slug: "gem-stones", description: "A selection of stones and traditional devotional objects.", keywords: "gemstone crystal stone" },
  { title: "Bajats", slug: "bajats", description: "Raised platforms for displaying sacred objects.", keywords: "chowki bajot platform stand" },
  { title: "Car Accessories", slug: "car-accessories", description: "Small devotional pieces for travel and the car.", keywords: "car dashboard idol hanging" },
];

export const weddingCategories: Collection[] = [
  { title: "Wedding Garlands", slug: "wedding-garlands", description: "Ceremonial garlands for the moments that bring families together.", keywords: "varmala jaimala mala garland haar" },
  { title: "Wedding Accessories", slug: "wedding-accessories", description: "Traditional details for wedding rituals and celebration.", keywords: "kalire chooda sehra bangles accessories" },
  { title: "Silver Items", slug: "100-silver-items", description: "Silver ritual and gifting pieces for auspicious occasions.", keywords: "silver 925 coin gift arti" },
  { title: "Sweet Boxes", slug: "sweet-boxes", description: "Thoughtful presentation for sharing sweets and celebration.", keywords: "mithai box gift packaging" },
  { title: "Fresh Flowers", slug: "fresh-flowers", description: "Flowers and floral details for ceremonies and home.", keywords: "marigold genda rose jasmine flowers" },
  { title: "Artificial Jewellery", slug: "artificial-jewellery", description: "Finishing touches for wedding and festive dressing.", keywords: "jewelry necklace earrings bridal" },
  { title: "Handicrafts", slug: "handicrafts-items", description: "Handcrafted pieces that bring tradition into the home.", keywords: "handmade craft decor gift" },
  { title: "Home Decor", slug: "home-decor", description: "Traditional accents for celebration and everyday living.", keywords: "toran rangoli decor hanging" },
];

export const occasions: Collection[] = [
  { title: "Diwali", slug: "diwali", description: "Lamps, offerings and home details for the festival of lights.", keywords: "deepavali diya lakshmi puja lights" },
  { title: "Navratri", slug: "navratri", description: "Prepare for nine nights of devotion and celebration.", keywords: "durga garba dandiya mata" },
  { title: "Ganesh Chaturthi", slug: "ganesh-chaturthi", description: "Welcome Ganesh ji with thoughtful ritual essentials.", keywords: "ganpati ganesha modak" },
  { title: "Janmashtami", slug: "janmashtami", description: "Celebrate Krishna with murtis, swings and festive accessories.", keywords: "krishna laddu gopal jhula swing" },
  { title: "Karwa Chauth", slug: "karwa-chauth", description: "Ceremonial essentials for a cherished observance.", keywords: "karva chauth sieve channi thali" },
  { title: "Raksha Bandhan", slug: "raksha-bandhan", description: "Explore the official store's Raksha Bandhan collection.", keywords: "rakhi rakshabandhan" },
];

export const services: Collection[] = [
  { title: "Wedding Planning", slug: "wedding-planning", description: "Planning support for celebrations with many meaningful details.", keywords: "planner coordination" },
  { title: "Theme Weddings", slug: "theme-weddings", description: "Explore antique, vintage, rustic, beach and luxury themes.", keywords: "theme vintage rustic beach luxury" },
  { title: "Mandap Decoration", slug: "mandap-decoration", description: "A ceremonial focal point, thoughtfully dressed for the occasion.", keywords: "mandap stage decor" },
  { title: "Floral Decoration", slug: "floral-decoration", description: "Floral details for wedding ceremonies and celebrations.", keywords: "flowers florist decor" },
  { title: "Car Decoration", slug: "car-decoration", description: "A celebratory arrival, finished with traditional adornment.", keywords: "doli car flowers" },
  { title: "Home Decoration", slug: "home-decoration", description: "Prepare the home for pujas, ceremonies and family gatherings.", keywords: "home decor lights toran" },
  { title: "Religious Events", slug: "religious-events", description: "Event support for religious observances and ceremonies.", keywords: "path havan jagran kirtan" },
  { title: "Transportation", slug: "transportation", description: "Transportation service information from the official store.", keywords: "baraat horse car limo" },
  { title: "Wedding Makeup", slug: "wedding-make-ups", description: "Wedding makeup service information from the official store.", keywords: "bridal makeup artist mehndi" },
  { title: "Wedding Events", slug: "wedding-events", description: "Support for wedding celebrations and related events.", keywords: "sangeet mehndi haldi reception" },
  { title: "Invitation Cards", slug: "invitation-cards", description: "Invitations for weddings and meaningful occasions.", keywords: "invite cards printing" },
  { title: "Puberty Ceremony", slug: "puberty-ceremony", description: "Service information for a traditional family milestone.", keywords: "half saree ceremony" },
  { title: "Photo Booth", slug: "photo-booth", description: "A photo booth offering listed by the official store.", keywords: "photos photography booth" },
];

export const featuredProducts: Product[] = [
  { title: "Marble Dust Lord Kuber", slug: "marble-dust-lord-kuber", category: "Murtis & Idols", categorySlug: "murti", href: `${store.site}/product/marble-dust-lord-kuber/`, note: "Listed as sold in store only", keywords: "kuber murti idol marble" },
  { title: "Brass Finish Ganesh Lakshmi", slug: "brass-finish-ganesh-lakshmi-for-temple-home-office-festival-diwali-9", category: "Brass Statues", categorySlug: "brass-statues", href: `${store.site}/product/brass-finish-ganesh-lakshmi-for-temple-home-office-festival-diwali-9/`, note: "For temple, home, office and Diwali", keywords: "ganesh lakshmi brass diwali idol" },
  { title: "925 Silver Arti / Diya", slug: "925-silver-arti-diya", category: "Pooja Utensils", categorySlug: "pooja-utensils", href: `${store.site}/product/925-silver-arti-diya/`, note: "Sterling silver arti and diya", keywords: "silver diya arti aarti lamp 925" },
];

export const heritage = [
  { year: "1945", title: "Nirmal Book Depot", place: "Delhi Cantonment", text: "Late Shri Gurdev Singh opened Nirmal Book Depot in Sadar Bazar, Delhi Cantonment, with puja and wedding goods among its offerings." },
  { year: "1965", title: "A new generation", place: "Delhi Cantonment", text: "The shop was inherited by his son, Late Shri Amrit Singh." },
  { year: "1987", title: "Suhaag – The Shaadi Depot", place: "North America", text: "Amrit Singh established a wedding-focused business in North America." },
  { year: "1999", title: "Puja Wedding Store", place: "Brampton, Ontario", text: "Raman Singh established Puja Wedding Store in Brampton, Ontario." },
];

export const articles: Article[] = [
  {
    title: "A guide to puja essentials",
    slug: "puja-essentials-guide",
    dek: "A calm starting point for gathering the items your family's ritual tradition calls for.",
    readTime: "4 min read",
    related: [
      { label: "Pooja Samagri", href: "/puja/pooja-samagri" },
      { label: "Pooja Utensils", href: "/puja/pooja-utensils" },
      { label: "Home Mandirs", href: "/puja/mandir" },
    ],
    body: [
      { heading: "Begin with your tradition", text: "Rituals differ between families, regions and communities. Before shopping, ask an elder or your family priest which items your observance needs. A short written list saves last-minute trips and keeps the focus on the puja itself." },
      { heading: "The ritual table", text: "Most home pujas gather around a few familiar pieces. Use this as a prompt for your own list rather than a rule:", list: ["A thali (plate) to hold offerings", "A diya or lamp, with ghee or oil and cotton wicks", "Incense and a holder", "Kumkum, haldi and rice (akshat)", "A kalash or lota for water", "A small bell for arti"] },
      { heading: "Offerings and flowers", text: "Fresh flowers, leaves, fruit and sweets are usually bought close to the day. Dry samagri — incense, camphor, sacred thread — keeps well, so it is worth keeping a small supply at home." },
      { heading: "A place for devotion", text: "A home mandir or a raised bajat gives the murti a clean, dedicated place. Consider the space you have, the size of the murti and how easy it will be to clean around the lamp." },
      { heading: "Ask the store", text: "If you are unsure what an item is called or which size to choose, the Brampton team can help. Bring your list, or email it ahead of your visit." },
    ],
  },
  {
    title: "Preparing for wedding ceremonies",
    slug: "preparing-for-wedding-ceremonies",
    dek: "A practical look at the details that make a ceremony feel considered, and when to sort them.",
    readTime: "5 min read",
    related: [
      { label: "Wedding Garlands", href: "/wedding/wedding-garlands" },
      { label: "Wedding Accessories", href: "/wedding/wedding-accessories" },
      { label: "Wedding services", href: "/services" },
    ],
    body: [
      { heading: "Map the ceremonies first", text: "Many weddings span several events. List each one — engagement, mehndi, haldi, sangeet, the ceremony and reception — then note the ritual items and decor each needs. Some items, like garlands or a thali, may appear more than once." },
      { heading: "Order of priorities", text: "Book what has limited availability first, then fill in details:", list: ["Venue and date", "Decor and mandap, if needed", "Makeup and transportation", "Invitations, allowing time for printing and posting", "Garlands, accessories and gift boxes"] },
      { heading: "Fresh versus keepsake", text: "Fresh flowers and garlands are arranged close to the day. Silver items, jewellery and accessories can be chosen weeks ahead and often become keepsakes, so they reward unhurried choosing." },
      { heading: "Keep one shared list", text: "Share a single checklist with the family so each item has an owner. When you speak with a service provider, bring the date, the location, the number of guests and any photos of styles you like." },
    ],
  },
  {
    title: "Celebrating the festival calendar",
    slug: "festival-calendar",
    dek: "How to prepare for the year's observances without the last-minute rush.",
    readTime: "3 min read",
    related: [
      { label: "Diwali", href: "/occasions/diwali" },
      { label: "Navratri", href: "/occasions/navratri" },
      { label: "All occasions", href: "/occasions" },
    ],
    body: [
      { heading: "Festival dates move", text: "Most Hindu festivals follow the lunar calendar, so their dates on the Gregorian calendar change each year. Check a panchang or your temple's calendar early in the year and note the dates that matter to your family." },
      { heading: "Prepare in seasons", text: "Grouping preparations helps. Late summer often brings Raksha Bandhan, Janmashtami and Ganesh Chaturthi; autumn brings Navratri, Karwa Chauth and Diwali. Restock dry samagri before each season." },
      { heading: "Reuse with care", text: "Brass and silver pieces, murtis and mandir items last for years with gentle cleaning. Store them wrapped in soft cloth and away from moisture between festivals." },
      { heading: "Leave room for fresh things", text: "Flowers, leaves and sweets are best bought in the days before. Plan a short trip close to the festival for those, and keep the rest ready in advance." },
    ],
  },
];

export const sectionMeta: Record<Section, { label: string; items: Collection[] }> = {
  puja: { label: "Puja", items: pujaCategories },
  wedding: { label: "Wedding", items: weddingCategories },
  occasions: { label: "Occasions", items: occasions },
  services: { label: "Services", items: services },
};

export function sectionOf(slug: string): Section | undefined {
  return (Object.keys(sectionMeta) as Section[]).find((s) => sectionMeta[s].items.some((x) => x.slug === slug));
}
export function hrefFor(slug: string) {
  const s = sectionOf(slug);
  return s ? `/${s}/${slug}` : "/";
}
export function allCollections() {
  return [...pujaCategories, ...weddingCategories, ...occasions, ...services];
}
export function findCollection(slug: string) {
  return allCollections().find((item) => item.slug === slug);
}
export function productsIn(categorySlug: string) {
  return featuredProducts.filter((p) => p.categorySlug === categorySlug);
}

export type SearchEntry = { type: "Puja" | "Wedding" | "Occasion" | "Service" | "Product" | "Journal" | "Page"; title: string; text: string; href: string; slug: string; keywords: string };
export function searchIndex(): SearchEntry[] {
  const fromSection = (s: Section, type: SearchEntry["type"]) =>
    sectionMeta[s].items.map((c) => ({ type, title: c.title, text: c.description, href: `/${s}/${c.slug}`, slug: c.slug, keywords: c.keywords ?? "" }));
  return [
    ...featuredProducts.map((p) => ({ type: "Product" as const, title: p.title, text: `${p.category} · ${p.note}`, href: `/product/${p.slug}`, slug: p.categorySlug, keywords: p.keywords ?? "" })),
    ...fromSection("puja", "Puja"),
    ...fromSection("wedding", "Wedding"),
    ...fromSection("occasions", "Occasion"),
    ...fromSection("services", "Service"),
    ...articles.map((a) => ({ type: "Journal" as const, title: a.title, text: a.dek, href: `/journal/${a.slug}`, slug: "journal", keywords: a.body.map((b) => b.heading).join(" ") })),
    { type: "Page", title: "Our Heritage", text: "The family story from 1945 to today.", href: "/our-story", slug: "heritage", keywords: "history family about story" },
    { type: "Page", title: "Visit & Contact", text: "Address, phone and email for the Brampton store.", href: "/contact", slug: "contact", keywords: "address phone email location directions visit hours" },
  ];
}
