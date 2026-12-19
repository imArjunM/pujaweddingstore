import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { Motif, motifFor, type Tone } from "@/components/art";
import { Visual } from "@/components/photo";
import { SaveButton, AddToBagButton } from "@/components/client";
import type { Collection, Product } from "@/lib/content";
import type { ListItem } from "@/lib/store";

export function Breadcrumbs({ trail }: { trail: { label: string; href?: string }[] }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <Link href="/">Home</Link>
      {trail.map((t, i) => (
        <span key={t.label} style={{ display: "contents" }}>
          <span aria-hidden="true">/</span>
          {t.href && i < trail.length - 1 ? <Link href={t.href}>{t.label}</Link> : <span aria-current="page">{t.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function PageHero({ eyebrow, title, intro, trail, art, aside, children }: { eyebrow: string; title: string; intro?: string; trail: { label: string; href?: string }[]; art?: ReactNode; aside?: ReactNode; children?: ReactNode }) {
  return (
    <section className="page-hero">
      <div className={`container page-hero__inner${art ? " page-hero__inner--art" : ""}`}>
        <div>
          <Breadcrumbs trail={trail} />
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="h-display">{title}</h1>
          {intro && <p className="lede">{intro}</p>}
          {children}
        </div>
        {art ? <div className="page-hero__art">{art}</div> : aside ? <div>{aside}</div> : null}
      </div>
    </section>
  );
}

export function SectionHead({ eyebrow, title, copy, action }: { eyebrow: string; title: ReactNode; copy?: string; action?: ReactNode }) {
  return (
    <div className="section-head">
      <div className="section-head__text">
        <span className="eyebrow">{eyebrow}</span>
        <h2 className="h-section">{title}</h2>
        {copy && <p className="copy">{copy}</p>}
      </div>
      {action}
    </div>
  );
}

export function CollectionCard({ item, href, index, tone = "sand", heading = "h2", cta = "Explore" }: { item: Collection; href: string; index?: number; tone?: Tone; heading?: "h2" | "h3"; cta?: string }) {
  const H = heading;
  return (
    <Link href={href} className="collection-card">
      <div className="collection-card__art">
        <Visual slug={item.slug} tone={tone} sizes="(max-width: 700px) 50vw, 33vw" />
      </div>
      <div className="collection-card__body">
        {index !== undefined && <span className="collection-card__index">No. {String(index + 1).padStart(2, "0")}</span>}
        <H>{item.title}</H>
        <p>{item.description}</p>
        <span className="collection-card__more">
          {cta} <ArrowRight size={14} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

export function productItem(p: Product): ListItem {
  return { slug: p.slug, title: p.title, category: p.category, href: `/product/${p.slug}`, kind: "product", art: p.slug };
}

export function ProductCard({ product }: { product: Product }) {
  const item = productItem(product);
  return (
    <article className="product-card">
      <div className="product-card__media">
        <Link href={`/product/${product.slug}`} aria-label={product.title} tabIndex={-1}>
          <Visual slug={product.slug} tone="paper" sizes="(max-width: 700px) 100vw, 33vw" />
        </Link>
        <span className="photo-note">Representative image</span>
        <span className="tag">{product.category}</span>
        <span className="product-card__save">
          <SaveButton item={item} />
        </span>
      </div>
      <div className="product-card__body">
        <Link href={`/product/${product.slug}`} className="product-card__title">
          {product.title}
        </Link>
        <p className="product-card__note">{product.note}</p>
        <div className="product-card__actions">
          <AddToBagButton item={item} size="sm" />
          <Link className="text-link" href={`/product/${product.slug}`}>
            Details <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function LinkRow({ href, title, slug, index }: { href: string; title: string; slug: string; index: number }) {
  return (
    <Link className="link-row" href={href}>
      <Motif name={motifFor(slug)} size={40} className="link-row__icon" strokeWidth={4} />
      <span className="link-row__title">{title}</span>
      <span className="link-row__num">
        {String(index + 1).padStart(2, "0")} <ArrowUpRight size={14} aria-hidden="true" />
      </span>
    </Link>
  );
}
