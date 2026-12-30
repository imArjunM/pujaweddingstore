import { Visual } from "@/components/photo";
import type { Tone } from "@/components/art";

const OWN_IMAGE = /\/images\/([a-z0-9-]+)-(640|1280|1920)\.webp$/;

/**
 * An image from the API (product, collection, service or article). Images that point at
 * the storefront's own /images set get a responsive srcset; anything without an image
 * falls back to the house photo or line illustration for that slug.
 */
export function RemoteImage({ src, alt, slug, sizes = "(max-width: 700px) 100vw, 33vw", tone = "paper", priority, position, artOnly }: { src?: string | null; alt: string; slug?: string; sizes?: string; tone?: Tone; priority?: boolean; position?: string; artOnly?: boolean }) {
  // Products without a photo get their collection's illustration, never another product's photo.
  if (!src) return <Visual slug={slug} tone={tone} sizes={sizes} priority={priority} label={alt || undefined} artOnly={artOnly} />;
  const own = src.match(OWN_IMAGE);
  const local = own ? `/images/${own[1]}` : null;
  return (
    <span className="photo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={local ? `${local}-1280.webp` : src}
        srcSet={local ? [640, 1280, 1920].map((w) => `${local}-${w}.webp ${w}w`).join(", ") : undefined}
        sizes={local ? sizes : undefined}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        style={position ? { objectPosition: position } : undefined}
      />
    </span>
  );
}
