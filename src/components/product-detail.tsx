"use client";
import Link from "next/link";
import { useState } from "react";
import { Heart, Check } from "lucide-react";
import { type Product, products, money, skuLabel, label } from "@/lib/catalog";
import { useStore } from "./store";
import { ProductGrid } from "./product-card";
export function ProductDetail({ product: p }: { product: Product }) {
  const [skuId, setSkuId] = useState(""),
    [added, setAdded] = useState(false);
  const { add, wishlist, toggleWish } = useStore();
  const related = products.filter((x) => p.related.includes(x.id));
  const outfit = products.filter(
    (x) => p.completeLook.includes(x.id) && !p.related.includes(x.id),
  );
  return (
    <>
      <div className="pdp">
        <div className="pdp-info">
          <p className="eyebrow">
            <Link href="/shop">SHOP</Link> /{" "}
            <Link href={`/shop/${p.category}`}>{label(p.category)}</Link>
          </p>
          <p className="eyebrow">{p.fit.toUpperCase()} FIT</p>
          <h1>{p.title}</h1>
          <p className="price">{money(p.variant.priceMinor)}</p>
          <p>
            A {p.fit.toLowerCase()} silhouette in{" "}
            {p.variant.color.toLowerCase()}. Find your everyday rotation.
          </p>
          <button
            className="save-link"
            aria-pressed={wishlist.includes(p.id)}
            onClick={() => toggleWish(p.id)}
          >
            <Heart
              size={17}
              fill={wishlist.includes(p.id) ? "currentColor" : "none"}
            />
            {wishlist.includes(p.id) ? "Saved to wishlist" : "Save to wishlist"}
          </button>
          <div className="mini-recommendations">
            <p className="eyebrow">GOES WELL WITH</p>
            {outfit.slice(0, 2).map((x) => (
              <Link key={x.id} href={`/products/${x.slug}`}>
                <img
                  src={"/" + x.variant.productPng}
                  alt=""
                  width="60"
                  height="80"
                />
                <span>
                  {x.title}
                  <br />
                  <small>{money(x.variant.priceMinor)}</small>
                </span>
              </Link>
            ))}
          </div>
        </div>
        <div className="pdp-gallery">
          <div>
            <img
              src={"/" + p.variant.productPng}
              alt={`${p.title}, garment front`}
              width="600"
              height="800"
            />
          </div>
          {p.assetReview === "preview-ready" && (
            <div>
              <img
                src={"/" + p.variant.modelHover}
                alt={`${p.title} on model, illustrative preview`}
                width="600"
                height="800"
              />
            </div>
          )}
          <p className="gallery-note">
            PRODUCT STUDY / {p.id.toUpperCase()}
            <br />
            Synthetic preview imagery · not production photography
          </p>
        </div>
        <div className="pdp-purchase">
          <p className="eyebrow">MAKE IT YOURS</p>
          <p>
            Wash: <strong>{p.variant.color}</strong>
          </p>
          <div className="variant-thumb">
            <img
              src={"/" + p.variant.productPng}
              alt={p.variant.color}
              width="50"
              height="65"
            />
            <Check size={14} />
          </div>
          <div className="size-heading">
            <label htmlFor="sku">Select your size</label>
            <Link href="/size-guide">Size guide</Link>
          </div>
          <select
            id="sku"
            value={skuId}
            onChange={(e) => {
              setSkuId(e.target.value);
              setAdded(false);
            }}
          >
            <option value="">Choose a size</option>
            {p.variant.skus.map((s) => (
              <option
                key={s.id}
                value={s.id}
                disabled={s.stockOnHand <= s.reserved}
              >
                {skuLabel(s)}
                {s.stockOnHand <= s.reserved ? " — sold out" : ""}
              </option>
            ))}
          </select>
          <div className="size-grid">
            {p.variant.skus.map((s) => (
              <button
                key={s.id}
                disabled={s.stockOnHand <= s.reserved}
                aria-pressed={skuId === s.id}
                onClick={() => {
                  setSkuId(s.id);
                  setAdded(false);
                }}
              >
                {skuLabel(s)}
              </button>
            ))}
          </div>
          <button
            className="button full"
            disabled={!skuId}
            onClick={() => {
              if (add(p.id, skuId)) setAdded(true);
            }}
          >
            {added ? "Add another to bag" : "Add to bag"}
            <span>{money(p.variant.priceMinor)}</span>
          </button>
          {!skuId && (
            <p className="caption">Choose a size to add this piece.</p>
          )}
          {added && (
            <p role="status">
              Added to your bag.{" "}
              <Link className="text-link" href="/cart">
                View bag
              </Link>
            </p>
          )}
          <p className="caption">
            Demo product, price & stock. No purchase will be charged.
          </p>
          {[
            [
              "Size & fit",
              `${p.fit} fit. Sizes are illustrative labels; verified garment measurements and model sizing are not yet supplied.`,
            ],
            [
              "Fabric & materials",
              "Material composition, weight, origin and care instructions are awaiting verified supplier information.",
            ],
            [
              "Delivery & returns",
              "Shipping fees, delivery zones and returns policy will be confirmed before launch.",
            ],
          ].map(([title, text]) => (
            <details key={title}>
              <summary>{title}</summary>
              <p>{text}</p>
            </details>
          ))}
        </div>
      </div>
      <section className="section">
        <div className="section-heading">
          <h2>Related pieces</h2>
          <Link className="text-link" href={`/shop/${p.category}`}>
            Explore the category
          </Link>
        </div>
        <ProductGrid items={related.slice(0, 4)} />
      </section>
      <section className="section">
        <div className="section-heading">
          <h2>Complete the look</h2>
          <p className="muted">
            A complementary edit. Choose a size on each product.
          </p>
        </div>
        <ProductGrid items={outfit.slice(0, 4)} />
      </section>
    </>
  );
}
