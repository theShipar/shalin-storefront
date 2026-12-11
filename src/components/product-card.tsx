"use client";

import { Heart } from "lucide-react";
import { useState } from "react";
import { type Product, money } from "@/lib/catalog";
import { useStore } from "./store";
export function ProductCard({ product: p }: { product: Product }) {
  const { wishlist, toggleWish } = useStore();
  const [loaded, setLoaded] = useState(false),
    [failed, setFailed] = useState(false),
    [preview, setPreview] = useState(false);
  return (
    <article
      className={`product-card ${loaded && !failed ? "has-model" : ""} ${preview ? "show-model" : ""}`}
    >
      <a href={`/products/${p.slug}`} className="product-link">
        <div className="product-media">
          <img
            className="garment"
            src={"/" + p.variant.productPng}
            alt={`${p.title}, ${p.variant.color}`}
            width="600"
            height="800"
            loading="lazy"
          />
          {p.assetReview === "preview-ready" && !failed && (
            <img
              className="model"
              src={"/" + p.variant.modelHover}
              alt=""
              width="600"
              height="800"
              loading="lazy"
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
            />
          )}
        </div>
        <div className="product-meta">
          <span className="product-fit">
            {p.fit} fit · {p.variant.color}
          </span>
          <h3>{p.title}</h3>
          <span>{money(p.variant.priceMinor)}</span>
        </div>
      </a>
      <button
        className="wish-button"
        aria-label={`${wishlist.includes(p.id) ? "Remove" : "Save"} ${p.title} ${wishlist.includes(p.id) ? "from" : "to"} wishlist`}
        aria-pressed={wishlist.includes(p.id)}
        onClick={() => toggleWish(p.id)}
      >
        <Heart
          size={17}
          fill={wishlist.includes(p.id) ? "currentColor" : "none"}
        />
      </button>
      {loaded && !failed && (
        <button
          className="model-toggle"
          aria-pressed={preview}
          onClick={() => setPreview(!preview)}
        >
          {preview ? "View garment" : "On model"}
        </button>
      )}
    </article>
  );
}
export function ProductGrid({ items }: { items: Product[] }) {
  return (
    <div className="product-grid">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
