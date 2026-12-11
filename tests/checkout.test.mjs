import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  createDemoState,
  quoteCart,
  placeOrder,
  transitionOrder,
  expireReservations,
} from "../src/lib/checkout-engine.ts";
const { products } = JSON.parse(
  readFileSync(new URL("../src/lib/catalog.json", import.meta.url), "utf8"),
);
const p = products[0],
  sku = p.variant.skus[0],
  now = Date.UTC(2026, 11, 10);
const lines = [{ productId: p.id, skuId: sku.id, quantity: 2 }];
function input(
  state,
  scenario = "success",
  key = "checkout-attempt-0001",
  items = lines,
) {
  return {
    lines: items,
    zone: "dhaka-demo",
    promo: "",
    scenario,
    idempotencyKey: key,
    quoteFingerprint: quoteCart(state, products, items, "dhaka-demo", "", now)
      .fingerprint,
  };
}
const hasCode = (code) => (error) => error.code === code;
test("quotes use canonical prices, fixture delivery, and integer discount math", () => {
  const q = quoteCart(
    createDemoState(),
    products,
    [{ ...lines[0], unitPriceMinor: 1 }],
    "dhaka-demo",
    "demo10",
    now,
  );
  assert.equal(q.subtotalMinor, 498000);
  assert.equal(q.discountMinor, 49800);
  assert.equal(q.shippingMinor, 6000);
  assert.equal(q.totalMinor, 454200);
});
test("empty bag, bad promo, unsupported delivery and malformed quantities are rejected", () => {
  const state = createDemoState();
  assert.throws(
    () => quoteCart(state, products, [], "dhaka-demo", "", now),
    hasCode("EMPTY_CART"),
  );
  assert.throws(
    () => quoteCart(state, products, lines, "other", "", now),
    hasCode("NO_DELIVERY"),
  );
  assert.throws(
    () => quoteCart(state, products, lines, "dhaka-demo", "SAVE99", now),
    hasCode("INVALID_PROMO"),
  );
  assert.throws(
    () =>
      quoteCart(
        state,
        products,
        [{ ...lines[0], quantity: 0 }],
        "dhaka-demo",
        "",
        now,
      ),
    hasCode("INVALID_CART"),
  );
});
test("identical checkout retries return the same order and deduct stock once", () => {
  const state = createDemoState(),
    request = input(state);
  const first = placeOrder(state, products, request, now, "order-1"),
    retry = placeOrder(state, products, request, now + 1, "order-2");
  assert.equal(retry.id, first.id);
  assert.equal(state.orders.length, 1);
  assert.equal(first.status, "confirmed");
  const remaining = [{ ...lines[0], quantity: sku.stockOnHand - 2 }];
  assert.doesNotThrow(() =>
    quoteCart(state, products, remaining, "dhaka-demo", "", now),
  );
  assert.throws(
    () =>
      quoteCart(
        state,
        products,
        [{ ...lines[0], quantity: sku.stockOnHand - 1 }],
        "dhaka-demo",
        "",
        now,
      ),
    hasCode("STOCK_CONFLICT"),
  );
});
test("reusing an idempotency key for different data is rejected", () => {
  const state = createDemoState(),
    request = input(state);
  placeOrder(state, products, request, now, "order-1");
  assert.throws(
    () =>
      placeOrder(
        state,
        products,
        { ...request, scenario: "pending" },
        now,
        "order-2",
      ),
    hasCode("IDEMPOTENCY_CONFLICT"),
  );
});
test("price changes require a fresh quote instead of silently charging more", () => {
  const state = createDemoState(),
    request = input(state);
  const changed = structuredClone(products);
  changed[0].variant.priceMinor += 100;
  assert.throws(
    () => placeOrder(state, changed, request, now, "order-1"),
    hasCode("PRICE_CHANGED"),
  );
  assert.equal(state.orders.length, 0);
});
test("pending orders reserve stock; decline releases it exactly once", () => {
  const state = createDemoState();
  const order = placeOrder(
    state,
    products,
    input(state, "pending"),
    now,
    "order-1",
  );
  assert.equal(order.payment, "pending");
  assert.throws(
    () =>
      quoteCart(
        state,
        products,
        [{ ...lines[0], quantity: sku.stockOnHand }],
        "dhaka-demo",
        "",
        now,
      ),
    hasCode("STOCK_CONFLICT"),
  );
  transitionOrder(state, order.id, "decline", now + 1);
  assert.doesNotThrow(() =>
    quoteCart(
      state,
      products,
      [{ ...lines[0], quantity: sku.stockOnHand }],
      "dhaka-demo",
      "",
      now,
    ),
  );
  assert.throws(
    () => transitionOrder(state, order.id, "approve", now + 2),
    hasCode("INVALID_TRANSITION"),
  );
});
test("expired reservations release stock and cannot be approved", () => {
  const state = createDemoState();
  const order = placeOrder(
    state,
    products,
    input(state, "pending"),
    now,
    "order-1",
  );
  expireReservations(state, now + 600001);
  assert.equal(order.status, "expired");
  assert.equal(order.history.length, 2);
  expireReservations(state, now + 900000);
  assert.equal(order.history.length, 2);
  assert.throws(
    () => transitionOrder(state, order.id, "approve", now + 900000),
    hasCode("INVALID_TRANSITION"),
  );
  assert.doesNotThrow(() =>
    quoteCart(
      state,
      products,
      [{ ...lines[0], quantity: sku.stockOnHand }],
      "dhaka-demo",
      "",
      now + 900000,
    ),
  );
});
test("failed payments and stock-conflict scenarios do not consume inventory", () => {
  const state = createDemoState();
  placeOrder(state, products, input(state, "failure"), now, "order-1");
  assert.equal(state.orders[0].status, "payment_failed");
  assert.doesNotThrow(() =>
    quoteCart(
      state,
      products,
      [{ ...lines[0], quantity: sku.stockOnHand }],
      "dhaka-demo",
      "",
      now,
    ),
  );
  assert.throws(
    () =>
      placeOrder(
        state,
        products,
        input(state, "stock-conflict", "checkout-attempt-0002"),
        now,
        "order-2",
      ),
    hasCode("STOCK_CONFLICT"),
  );
  assert.equal(state.orders.length, 1);
});
test("order snapshots remain unchanged when catalog facts change", () => {
  const state = createDemoState(),
    catalog = structuredClone(products);
  const order = placeOrder(state, catalog, input(state), now, "order-1");
  catalog[0].title = "Changed";
  catalog[0].variant.priceMinor = 1;
  assert.equal(order.lines[0].title, p.title);
  assert.equal(order.lines[0].unitPriceMinor, p.variant.priceMinor);
});
test("session state isolates orders and stock", () => {
  const first = createDemoState(),
    second = createDemoState();
  placeOrder(first, products, input(first), now, "order-1");
  assert.equal(second.orders.length, 0);
  assert.throws(
    () => transitionOrder(second, "order-1", "approve", now),
    hasCode("NOT_FOUND"),
  );
  assert.doesNotThrow(() =>
    quoteCart(
      second,
      products,
      [{ ...lines[0], quantity: sku.stockOnHand }],
      "dhaka-demo",
      "",
      now,
    ),
  );
});
