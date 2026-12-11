import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { validateCart, cartTotal } from "../src/lib/commerce.ts";
const { products } = JSON.parse(
  readFileSync(new URL("../src/lib/catalog.json", import.meta.url), "utf8"),
);
const p = products[0],
  sku = p.variant.skus[0];
test("merges duplicate SKUs and caps against available inventory", () => {
  const lines = validateCart(
    [
      { productId: p.id, skuId: sku.id, quantity: 5 },
      { productId: p.id, skuId: sku.id, quantity: 6 },
    ],
    products,
  );
  assert.equal(lines.length, 1);
  assert.equal(lines[0].quantity, sku.stockOnHand - sku.reserved);
});
test("rejects unknown, negative, fractional and zero quantities", () => {
  for (const n of [-1, 0, 1.5, NaN])
    assert.deepEqual(
      validateCart([{ productId: p.id, skuId: sku.id, quantity: n }], products),
      [],
    );
  assert.deepEqual(
    validateCart(
      [{ productId: "missing", skuId: sku.id, quantity: 1 }],
      products,
    ),
    [],
  );
});
test("calculates integer minor-unit totals from catalog, not stored prices", () => {
  assert.equal(
    cartTotal(
      [{ productId: p.id, skuId: sku.id, quantity: 2, priceMinor: 1 }],
      products,
    ),
    p.variant.priceMinor * 2,
  );
});
test("reserved and sold-out units cannot enter cart", () => {
  const stock = [
    {
      id: "a",
      variant: {
        priceMinor: 100,
        skus: [{ id: "b", stockOnHand: 3, reserved: 3 }],
      },
    },
  ];
  assert.deepEqual(
    validateCart([{ productId: "a", skuId: "b", quantity: 1 }], stock),
    [],
  );
});
test("catalog IDs and slugs are unique and all media paths exist", () => {
  assert.equal(new Set(products.map((p) => p.id)).size, products.length);
  assert.equal(new Set(products.map((p) => p.slug)).size, products.length);
  for (const p of products) {
    for (const path of [p.variant.productPng, p.variant.modelHover])
      assert.ok(
        existsSync(new URL("../public/" + path, import.meta.url)),
        path,
      );
    assert.ok(p.variant.skus.every((s) => s.stockOnHand >= s.reserved));
  }
});
test("recommendations resolve and complementary groups are distinct", () => {
  for (const p of products) {
    for (const id of [...p.related, ...p.completeLook]) {
      assert.ok(
        products.some((x) => x.id === id),
        id,
      );
      assert.notEqual(id, p.id);
    }
    assert.ok(p.related.every((id) => !p.completeLook.includes(id)));
  }
});
