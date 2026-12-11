import assert from "node:assert/strict";
const base = process.env.SHALIN_TEST_URL || "http://localhost:3107";
function client() {
  let cookie = "";
  return async (path, body, origin = base) => {
    const r = await fetch(base + "/api/demo/" + path, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        ...(cookie ? { cookie } : {}),
        ...(body === undefined
          ? {}
          : { "Content-Type": "application/json", Origin: origin }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const set = r.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0];
    return { status: r.status, data: await r.json() };
  };
}
const first = client(),
  other = client();
const lines = [
  {
    productId: "photo-001",
    skuId: "photo-001-28-30",
    quantity: 1,
    unitPriceMinor: 1,
  },
];
const quote = await first("quote", {
  lines,
  zone: "dhaka-demo",
  promo: "DEMO10",
});
assert.equal(quote.status, 200);
assert.equal(quote.data.quote.totalMinor, 230100);
const request = {
  lines,
  zone: "dhaka-demo",
  promo: "DEMO10",
  scenario: "pending",
  idempotencyKey: crypto.randomUUID(),
  quoteFingerprint: quote.data.quote.fingerprint,
};
const [a, b] = await Promise.all([
  first("checkout", request),
  first("checkout", request),
]);
assert.equal(a.status, 200);
assert.equal(a.data.order.id, b.data.order.id);
assert.equal(a.data.order.status, "pending_payment");
assert.equal((await first("orders")).data.orders.length, 1);
assert.equal((await other("orders/" + a.data.order.id)).status, 404);
assert.equal(
  (
    await first(
      "quote",
      { lines, zone: "dhaka-demo", promo: "" },
      "https://unrelated.invalid",
    )
  ).status,
  403,
);
assert.equal(
  (await first("quote", { lines: [null], zone: "dhaka-demo", promo: "" }))
    .status,
  409,
);
const approved = await first("orders/" + a.data.order.id, {
  action: "approve",
});
assert.equal(approved.data.order.status, "confirmed");
assert.equal(
  (await first("orders/" + a.data.order.id, { action: "approve" })).status,
  409,
);
const failedQuote = await first("quote", {
  lines,
  zone: "outside-demo",
  promo: "",
});
const failed = await first("checkout", {
  ...request,
  zone: "outside-demo",
  promo: "",
  scenario: "failure",
  idempotencyKey: crypto.randomUUID(),
  quoteFingerprint: failedQuote.data.quote.fingerprint,
});
assert.equal(failed.data.order.status, "payment_failed");
console.log(
  "PASS: canonical totals, concurrent idempotency, order listing, cross-session isolation, origin protection, malformed input, pending approval, invalid transition, and declined payment.",
);
