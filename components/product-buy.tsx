"use client";

import { useState } from "react";
import { AddToCartButton, QuantityStepper, SaveButton } from "@/components/client";
import { formatMoney } from "@/lib/format";
import type { ListItem } from "@/lib/store";
import type { ProductDetail } from "@/lib/types";

/** Option picker, live price for the chosen option, quantity and add to bag. */
export function ProductBuy({ product, item }: { product: ProductDetail; item: ListItem }) {
  const firstAvailable = product.variants.find((v) => v.inStock) ?? product.variants[0];
  const [variantId, setVariantId] = useState(firstAvailable?.id);
  const [qty, setQty] = useState(1);
  const variant = product.variants.find((v) => v.id === variantId) ?? firstAvailable;
  const max = Math.max(1, Math.min(variant?.maxQuantity ?? 99, 99));
  const onSale = variant?.compareAtPrice && variant.compareAtPrice > variant.price;

  return (
    <div className="buy">
      {variant && (
        <p className="price price--lg">
          {formatMoney(variant.price)}
          {onSale && <s className="price__was">{formatMoney(variant.compareAtPrice)}</s>}
        </p>
      )}
      {product.variants.length > 1 && (
        <fieldset className="buy__options">
          <legend className="small">Choose an option</legend>
          <div className="variant-picker">
            {product.variants.map((v) => (
              <button key={v.id} type="button" aria-pressed={v.id === variant?.id} disabled={!v.inStock} onClick={() => { setVariantId(v.id); setQty(1); }}>
                {v.name}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {variant && !product.inStoreOnly && variant.inStock && variant.stockLeft !== null && variant.stockLeft <= 5 && (
        <p className="stock stock--low">Only {variant.stockLeft} left</p>
      )}
      <div className="detail__buttons">
        {!product.inStoreOnly && variant?.inStock && <QuantityStepper value={qty} onChange={(n) => setQty(Math.max(1, Math.min(max, n)))} max={max} label={product.name} />}
        <AddToCartButton product={{ ...product, inStock: Boolean(variant?.inStock) && product.inStock }} variantId={variant?.id} quantity={qty} />
        <SaveButton item={item} variant="button" />
      </div>
      {variant?.sku && <p className="fine">SKU {variant.sku}</p>}
    </div>
  );
}
