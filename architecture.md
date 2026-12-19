# Puja & Wedding Store — Architecture and Design

## Product direction

Premium Indian heritage retail and wedding services, grounded in verified public information about the Brampton store and its family history. The visual experience pairs an editorial catalogue with an illustrated ritual-art direction.

## Stack

- Next.js App Router with React and TypeScript strict mode.
- Tailwind CSS 4 via PostCSS, with design tokens expressed as CSS custom properties.
- Server-rendered route content and metadata; small client components for navigation, search, and contact/newsletter forms.
- Content-driven category, occasion and service routes with stable slugs.
- WooCommerce integration boundary: the existing store remains the source of truth for live stock, checkout, accounts and orders; product cards link to the canonical product pages until API access is configured.
- Static sitemap, robots and route manifest.

## Design language

**Design Movement:** Indian heritage editorial, drawing on archival botanical plates and temple architecture without reproducing another store's identity.

**Core Principles:** Authentic over embellished; spacious editorial hierarchy; ritual objects treated with reverence; commerce actions remain clear and honest.

**Color Philosophy:** Ivory paper and warm sand create calm; deep maroon carries ceremony; antique gold is used as a fine print-like accent; forest green anchors botanical details.

**Layout Paradigm:** Asymmetrical magazine compositions, vertical image panels, one wide feature paired with a narrow text rail, and varied section rhythms rather than repeated uniform card grids.

**Signature Elements:** Hand-drawn temple-arch linework; fine gold rules and floral divider marks; image mats edged like archival prints.

**Interaction Philosophy:** Quiet, direct transitions; navigation and shopping controls remain keyboard-accessible; no simulated stock, pricing, checkout or reviews.

**Animation:** Short opacity/position entrances only; respect reduced motion; no parallax that compromises reading.

**Typography System:** Cormorant Garamond display faces with Manrope body copy, self-hosted via @fontsource packages (no runtime Google Fonts request). Body text 16px; labels never below 11px.

**Brand Essence:** A family-rooted destination for sacred essentials and meaningful celebrations; warm, considered, trustworthy.

**Brand Voice:** Grounded and inviting. “Where every tradition finds its expression.” “For moments meant to be remembered.”

**Wordmark & Logo:** Custom text wordmark with a small hand-drawn diya/arch emblem.

**Signature Brand Color:** Deep heritage maroon `#742C2A`.

## Color tokens

`#F8F4E9` paper, `#F0E8D8` sand, `#742C2A` maroon, `#B28A4A` gold, `#DCCDB3` warm sand, `#344538` forest, `#332B25` ink.

## Project structure

- `app/`: App Router pages, layouts, metadata, sitemap/robots.
- `components/`: navigation, footer, illustration library (`art.tsx`), shared UI (`ui.tsx`), client controls (`client.tsx`), cart, account and search views.
- `lib/`: typed content (`content.ts`), search ranking (`search.tsx`) and browser-only bag/saved/recent lists (`store.ts`).
- `public/`: manifest, route list and local artwork.

## Content and commerce boundaries

Public catalogue category slugs, services and family history are based on the official site and user brief. Opening hours, reviews, inventory and live prices are omitted unless connected to a verifiable data source. Forms are presentational until a submission endpoint is configured. The source store's WooCommerce checkout is linked directly from product CTAs.

## Bag, account and search

- `/cart` — bag of catalogue items plus a service-enquiry list. Stored in localStorage only. Items hand off to the official WooCommerce cart/checkout; service enquiries compose a pre-filled email. No prices are shown or implied.
- `/account` — saved items, recently viewed, and links to the standard WooCommerce account endpoints (orders, addresses, details, lost password). Sign-in happens on the official store.
- `/search` — client-side search across items, categories, occasions, services, journal and pages, with synonyms (pooja/puja, aarti/arti…), type filters and popular searches. Header search shows live suggestions (`/` or Ctrl/Cmd+K opens it).
