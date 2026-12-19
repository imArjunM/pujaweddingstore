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

## Photography update
Eleven supplied images converted to WebP at 640/1280/1920px (`public/images/`, ~3.8 MB total from much larger originals) and served responsively with lazy loading. Mapping lives in `lib/media.ts` — edit `slugMedia` / `productMedia` to reassign. Anything without a fitting image keeps its line illustration.

| Image | Used for |
|---|---|
| puja-thali (hero.webp) | Home hero, Pooja Samagri, "Guide to puja essentials", account sign-in |
| temple-prayer (art.jpg) | Home "The sacred" card, Home Mandirs, Our Heritage hero, Puja mega-menu |
| wedding-pheras (wedding.jpg) | Home "The celebration" card, Wedding hero, Wedding Events |
| mandap (The_wedding_collection.webp) | Home wedding feature, Services hero, Mandap Decoration, Wedding mega-menu |
| ganesh (ganesh.jpg) | Murtis & Idols, Ganesh Chaturthi, Brass Ganesh Lakshmi item* |
| kuber (kuber.jpg) | Marble Dust Lord Kuber item*, Brass Statues |
| diya-brass (aarti.jpg) | Pooja Utensils, 925 Silver Arti / Diya item*, Occasions banner |
| diwali-diyas (diwali-celebration.jpg) | Occasions hero, Diwali, Home Decor, Home Decoration, festival guide |
| lighting-diya (light.jpg) | Puja hero, Navratri, Religious Events |
| marigold-garlands (celebration.jpg) | Wedding Garlands, Fresh Flowers, Floral Decoration, mobile menu |
| wedding-hands (wedding_2.jpg) | Wedding Planning, Wedding Accessories, wedding guide, contact page |

*Item images are labelled "Representative image" because they are not photographs of the exact catalogue item.
