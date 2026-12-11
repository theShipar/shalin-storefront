"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { filterProducts, label, fits } from "@/lib/catalog";
import { ProductGrid } from "./product-card";
import { FitExplorer } from "./fit-explorer";
export function CatalogView({
  category,
  title,
}: {
  category?: string;
  title?: string;
}) {
  const params = useSearchParams(),
    router = useRouter(),
    path = usePathname();
  const found = filterProducts(
    new URLSearchParams(params.toString()),
    category,
  );
  const count = Math.max(16, Math.min(64, Number(params.get("limit")) || 16));
  const change = (key: string, val: string) => {
    const next = new URLSearchParams(params.toString());
    if (val) next.set(key, val);
    else next.delete(key);
    next.delete("limit");
    router.replace(`${path}?${next}`, { scroll: false });
  };
  return (
    <>
      <div className="page-heading">
        <p className="eyebrow">
          <Link href="/">HOME</Link> / THE WARDROBE
        </p>
        <div className="heading-row">
          <h1>
            {title || (category ? label(category) : "The everyday wardrobe.")}
          </h1>
          <p>
            Good fit. Good feel.
            <br />
            Pieces to make your own.
          </p>
        </div>
        {path === "/bestsellers" && (
          <p className="muted">
            A curated demo edit. Sales rankings are not available yet.
          </p>
        )}
      </div>
      {category === "jeans" && <FitExplorer compact />}
      {path === "/search" && (
        <form className="catalog-search" action="/search">
          <label htmlFor="catalog-search">Search the wardrobe</label>
          <input
            id="catalog-search"
            name="q"
            defaultValue={params.get("q") || ""}
            placeholder="Product, fit, or wash"
          />
          <button className="button">Search</button>
        </form>
      )}
      <div className="catalog-toolbar">
        <span role="status">{found.length} pieces</span>
        <div className="filters">
          <label>
            Fit
            <select
              value={params.get("fit") || ""}
              onChange={(e) => change("fit", e.target.value)}
            >
              <option value="">All fits</option>
              {fits.map((f) => (
                <option key={f} value={f.toLowerCase()}>
                  {f}
                </option>
              ))}
            </select>
          </label>
          <label>
            Gender
            <select
              value={params.get("gender") || ""}
              onChange={(e) => change("gender", e.target.value)}
            >
              <option value="">Everyone</option>
              <option value="male">Men</option>
              <option value="female">Women</option>
            </select>
          </label>
          <label>
            Size
            <select
              value={params.get("size") || ""}
              onChange={(e) => change("size", e.target.value)}
            >
              <option value="">All sizes</option>
              {["28", "30", "32", "34", "36", "XS", "S", "M", "L", "XL"].map(
                (s) => (
                  <option key={s}>{s}</option>
                ),
              )}
            </select>
          </label>
          <label>
            Sort
            <select
              value={params.get("sort") || ""}
              onChange={(e) => change("sort", e.target.value)}
            >
              <option value="">Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </label>
        </div>
      </div>
      {params.size > 0 && (
        <div className="active-filters">
          <button onClick={() => router.replace(path, { scroll: false })}>
            Clear filters ×
          </button>
          {params.get("q") && <span>Search: “{params.get("q")}”</span>}
        </div>
      )}
      {found.length ? (
        <ProductGrid items={found.slice(0, count)} />
      ) : (
        <div className="empty">
          <h2>No pieces found.</h2>
          <p>Try another fit or clear your filters.</p>
          <Link className="button" href="/shop">
            Explore all pieces
          </Link>
        </div>
      )}
      {count < found.length && (
        <div className="load-more">
          <p>
            Showing {Math.min(count, found.length)} of {found.length}
          </p>
          <button
            className="button outline"
            onClick={() => {
              const next = new URLSearchParams(params.toString());
              next.set("limit", String(count + 16));
              router.replace(`${path}?${next}`, { scroll: false });
            }}
          >
            Load more pieces
          </button>
        </div>
      )}
    </>
  );
}
