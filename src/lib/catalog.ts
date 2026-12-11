import data from "./catalog.json";
export type Product = (typeof data.products)[number];
export type Sku = Product["variant"]["skus"][number];
export const categories = [
  "jeans",
  "trousers",
  "chinos",
  "cargo-pants",
  "joggers",
  "shorts",
  "t-shirts",
  "oversized-t-shirts",
  "polo-shirts",
  "casual-shirts",
  "formal-shirts",
  "sweatshirts",
  "hoodies",
  "knitwear",
  "denim-jackets",
  "bomber-jackets",
  "overshirts",
  "lightweight-jackets",
  "coats",
];
export const products = data.products.filter(
  (p) => categories.includes(p.category) && p.status === "published",
);
export const money = (minor: number) =>
  "৳ " + (minor / 100).toLocaleString("en-BD", { maximumFractionDigits: 2 });
export const label = (s: string) =>
  s.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());
export const skuLabel = (s: Sku) =>
  s.standardSize || `W${s.waistLabel} / L${s.lengthLabel}`;
export const byId = (id: string) => products.find((p) => p.id === id);
export const fits = [
  "Skinny",
  "Slim",
  "Tapered",
  "Regular",
  "Straight",
  "Relaxed",
  "Baggy",
  "Wide-Leg",
  ...new Set(
    products
      .map((p) => p.fit)
      .filter(
        (fit) =>
          ![
            "Skinny",
            "Slim",
            "Tapered",
            "Regular",
            "Straight",
            "Relaxed",
            "Baggy",
            "Wide-Leg",
          ].includes(fit),
      ),
  ),
];
export function filterProducts(params: URLSearchParams, category?: string) {
  const query = (params.get("q") || "").trim().toLowerCase();
  let result = products.filter(
    (p) =>
      (!category || p.category === category) &&
      (!params.get("fit") ||
        p.fit.toLowerCase().replaceAll(" ", "-") ===
          params.get("fit")?.toLowerCase()) &&
      (!params.get("gender") || p.gender === params.get("gender")) &&
      (!query ||
        `${p.title} ${p.category} ${p.fit} ${p.variant.color}`
          .toLowerCase()
          .includes(query)) &&
      (!params.get("size") ||
        p.variant.skus.some(
          (s) =>
            String(s.standardSize || s.waistLabel) === params.get("size") &&
            s.stockOnHand > s.reserved,
        )),
  );
  if (params.get("sort") === "price-asc")
    result = [...result].sort(
      (a, b) => a.variant.priceMinor - b.variant.priceMinor,
    );
  if (params.get("sort") === "price-desc")
    result = [...result].sort(
      (a, b) => b.variant.priceMinor - a.variant.priceMinor,
    );
  return result;
}
