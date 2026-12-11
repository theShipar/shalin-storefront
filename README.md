# SHALIN storefront

First local implementation of the supplied SHALIN Website Build Pack. Next.js App Router, React, strict TypeScript, shared CSS tokens, and local mock catalog data. No live commerce integrations.

## Run

Requires Node.js 22.18+ and npm.

```sh
npm install
npm run dev
```

Open http://localhost:3107. For validation:

```sh
npm test
npm run typecheck
npm run build
npm start
```

The catalog is `src/lib/catalog.json`, sourced from the newer 50-pair asset pack. Assets are copied into `public/assets`; private reference screenshots are never published. Canonical categories only are exposed; skirts and tank tops remain hidden pending navigation approval. Image pairs marked `needs-retouch` do not show model media.

## Current implementation

- Twelve-section editorial homepage, original logo, shared header, right-side modal navigation, responsive footer.
- Catalog/category/search routes with URL filters, sorting, size availability and explicit pagination.
- Fit explorer with gender controls, model previews, silhouettes and filtered collection links.
- Three-column desktop product detail with garment/model pairing, exact SKU selection and separate recommendation groups.
- Device-local wishlist and cart, stock-capped quantities and catalog-derived integer price totals.
- Story, materials, journal articles and clear policy/account/checkout build-stage pages.

## Mock boundaries

Prices, stock and images are illustrative. No payments, orders, authentication, personal-data submissions or email subscriptions occur. Browser storage contains only product/SKU IDs, quantities and wishlist IDs. Clear site data to reset the demo. The site is marked `noindex`; do not use this as a production storefront.

The complete staged scope, deviations, QA evidence and next steps are in `IMPLEMENTATION_STATUS.md`. Original instructions and references remain intact in `SHALIN_Website_Build_Pack/`.
