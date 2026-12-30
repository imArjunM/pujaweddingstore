import { ArtTile, type Tone } from "@/components/art";
import { media, mediaFor, type MediaKey } from "@/lib/media";

const WIDTHS = [640, 1280, 1920];

/** Responsive cover image that fills its parent. */
export function Photo({ k, sizes = "(max-width: 700px) 100vw, 50vw", priority, alt, position }: { k: MediaKey; sizes?: string; priority?: boolean; alt?: string; position?: string }) {
  const m = media[k];
  return (
    <span className="photo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/images/${k}-1280.webp`}
        srcSet={WIDTHS.map((w) => `/images/${k}-${w}.webp ${w}w`).join(", ")}
        sizes={sizes}
        alt={alt ?? m.alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        style={{ objectPosition: position ?? m.position ?? "50% 50%" }}
      />
    </span>
  );
}

/** Photo when the slug has one, otherwise the line illustration. */
/** A house photo for the slug when there is one, otherwise a line illustration. `artOnly` always draws the illustration. */
export function Visual({ slug, k, tone = "sand", sizes, label, priority, artOnly }: { slug?: string; k?: MediaKey; tone?: Tone; sizes?: string; label?: string; priority?: boolean; artOnly?: boolean }) {
  const key = artOnly ? undefined : (k ?? mediaFor(slug));
  if (key) return <Photo k={key} sizes={sizes} priority={priority} />;
  return <ArtTile slug={slug} tone={tone} label={label} />;
}
