# Design audit & update — December 2026

## Fixed
- **Alignment:** `.container` was combined with section classes whose `padding: X 0` erased side padding, so hero, journeys, occasions and timeline sat on a different left edge from other sections, and touched the screen edge on mobile (horizontal scroll). Layout now uses one container + `.section` (block padding only).
- **Broken images:** all `/manus-storage/...` images and the logo-as-product-image were missing. Replaced with a built-in SVG illustration library (`components/art.tsx`) — hero, temple and mandap scenes, plus a motif for every category, occasion and service. Illustrations are labelled as such where they stand in for products.
- **Overlaps & gaps:** product card tag overlapping title; nav chevrons wrapping under labels; empty stretched "Why" boxes; occasion numbers colliding with the next column; uneven section spacing.
- **Readability & accessibility:** type raised from 8–10px to a 12/14/16px+ scale; gold text darkened for contrast on light grounds; 44px tap targets; visible focus; Escape closes menus; mobile caption no longer covers the Add-to-bag button.
- **Fonts:** self-hosted (no Google Fonts runtime request).

## New
- `/cart` — bag with quantities, save-for-later, service-enquiry form, official checkout hand-off.
- `/account` — overview, saved items, recently viewed, orders & details, help.
- `/search` — ranked results with highlights, type filters, popular and recent searches; live suggestions in the header.
- Journal articles (`/journal/...`), redesigned product, collection, service, contact (email-composer form), heritage (vertical timeline), gallery and 404 pages.
- Header: bag and saved counts, mega-menu with feature panel, slide-in mobile drawer. Footer: CTA band, help links.

## Unchanged by design
No prices, stock, reviews, hours or client photos are invented. Checkout, orders and accounts remain on pujaweddingstore.com.
