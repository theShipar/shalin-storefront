import type { CartLine } from "./commerce";
export type CheckoutProduct = {
  id: string;
  title: string;
  slug: string;
  variant: {
    color: string;
    priceMinor: number;
    productPng: string;
    skus: {
      id: string;
      stockOnHand: number;
      reserved: number;
      standardSize: string | null;
      waistLabel: number | null;
      lengthLabel: number | null;
    }[];
  };
};
export type Scenario = "success" | "failure" | "pending" | "stock-conflict";
export type OrderLine = CartLine & {
  title: string;
  slug: string;
  color: string;
  size: string;
  image: string;
  unitPriceMinor: number;
};
export type Quote = {
  lines: OrderLine[];
  subtotalMinor: number;
  shippingMinor: number;
  discountMinor: number;
  taxMinor: number;
  totalMinor: number;
  zone: "dhaka-demo" | "outside-demo";
  promo: string;
  fingerprint: string;
};
export type DemoOrder = Quote & {
  id: string;
  number: string;
  createdAt: string;
  reservationExpiresAt: string | null;
  status:
    | "confirmed"
    | "pending_payment"
    | "payment_failed"
    | "cancelled"
    | "expired";
  payment: "paid" | "pending" | "failed" | "unpaid";
  fulfillment: "not_started";
  scenario: Scenario;
  history: { at: string; label: string }[];
  mock: true;
};
export type DemoState = {
  orders: DemoOrder[];
  attempts: Record<string, { fingerprint: string; orderId: string }>;
};
export class CheckoutError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "CheckoutError";
    this.code = code;
  }
}
export const createDemoState = (): DemoState => ({ orders: [], attempts: {} });
export const DEMO_CUSTOMER = {
  name: "Demo Customer",
  email: "shopper@example.com",
  address: "Sample address — not deliverable",
  phone: "Not collected in preview",
};
const fail = (code: string, message: string): never => {
  throw new CheckoutError(code, message);
};
export function expireReservations(state: DemoState, now: number) {
  for (const order of state.orders) {
    if (
      order.status === "pending_payment" &&
      order.reservationExpiresAt &&
      Date.parse(order.reservationExpiresAt) <= now
    ) {
      order.status = "expired";
      order.payment = "unpaid";
      order.history.push({
        at: new Date(now).toISOString(),
        label: "Demo reservation expired; stock released",
      });
    }
  }
}
export function quoteCart(
  state: DemoState,
  catalog: CheckoutProduct[],
  lines: CartLine[],
  zone: string,
  promo: string,
  now: number,
): Quote {
  expireReservations(state, now);
  if (!Array.isArray(lines) || lines.length === 0)
    fail("EMPTY_CART", "Your bag is empty. Add a piece before checking out.");
  if (lines.length > 100)
    fail("INVALID_CART", "This demo supports up to 100 bag lines.");
  if (zone !== "dhaka-demo" && zone !== "outside-demo")
    fail("NO_DELIVERY", "No demo delivery option is available for this zone.");
  const combined = new Map<string, CartLine>();
  for (const line of lines) {
    if (
      !line ||
      typeof line.productId !== "string" ||
      typeof line.skuId !== "string" ||
      !Number.isInteger(line.quantity) ||
      line.quantity < 1 ||
      line.quantity > 100
    )
      fail("INVALID_CART", "A bag quantity is invalid. Review your bag.");
    const previous = combined.get(line.skuId);
    if (previous && previous.productId !== line.productId)
      fail("INVALID_CART", "Invalid product and size combination.");
    combined.set(line.skuId, {
      productId: line.productId,
      skuId: line.skuId,
      quantity: (previous?.quantity || 0) + line.quantity,
    });
  }
  const snapshots: OrderLine[] = [];
  for (const line of combined.values()) {
    const product = catalog.find((p) => p.id === line.productId);
    const sku = product?.variant.skus.find((s) => s.id === line.skuId);
    if (!product || !sku)
      fail("UNAVAILABLE", "A piece is no longer available. Review your bag.");
    const used = state.orders
      .filter((o) => o.status === "confirmed" || o.status === "pending_payment")
      .reduce(
        (sum, o) =>
          sum +
          o.lines
            .filter((l) => l.skuId === sku!.id)
            .reduce((sum, l) => sum + l.quantity, 0),
        0,
      );
    const available = Math.max(0, sku!.stockOnHand - sku!.reserved - used);
    if (line.quantity > available)
      fail(
        "STOCK_CONFLICT",
        `${product!.title}: only ${available} of ${sku!.standardSize || `W${sku!.waistLabel} / L${sku!.lengthLabel}`} remain in this demo session. Reduce the quantity in your bag.`,
      );
    snapshots.push({
      ...line,
      title: product!.title,
      slug: product!.slug,
      color: product!.variant.color,
      size: sku!.standardSize || `W${sku!.waistLabel} / L${sku!.lengthLabel}`,
      image: product!.variant.productPng,
      unitPriceMinor: product!.variant.priceMinor,
    });
  }
  const subtotalMinor = snapshots.reduce(
    (sum, l) => sum + l.quantity * l.unitPriceMinor,
    0,
  );
  const code = promo.trim().toUpperCase();
  if (code && code !== "DEMO10")
    fail(
      "INVALID_PROMO",
      "That demo code is not valid. Use DEMO10 or remove the code.",
    );
  if (code && subtotalMinor < 100000)
    fail(
      "INVALID_PROMO",
      "DEMO10 requires a demo subtotal of at least ৳ 1,000.",
    );
  const discountMinor = code ? Math.floor(subtotalMinor / 10) : 0,
    shippingMinor = zone === "dhaka-demo" ? 6000 : 12000,
    taxMinor = 0;
  const fingerprint = JSON.stringify({
    lines: snapshots
      .map((l) => [l.productId, l.skuId, l.quantity, l.unitPriceMinor])
      .sort((a, b) => String(a[1]).localeCompare(String(b[1]))),
    zone,
    promo: code,
    shippingMinor,
    discountMinor,
    taxMinor,
  });
  return {
    lines: snapshots,
    subtotalMinor,
    shippingMinor,
    discountMinor,
    taxMinor,
    totalMinor: subtotalMinor + shippingMinor - discountMinor + taxMinor,
    zone: zone as Quote["zone"],
    promo: code,
    fingerprint,
  };
}
export function placeOrder(
  state: DemoState,
  catalog: CheckoutProduct[],
  input: {
    lines: CartLine[];
    zone: string;
    promo: string;
    scenario: Scenario;
    idempotencyKey: string;
    quoteFingerprint: string;
  },
  now: number,
  id: string,
): DemoOrder {
  if (!/^[a-zA-Z0-9-]{16,80}$/.test(input.idempotencyKey))
    fail(
      "INVALID_REQUEST",
      "Invalid checkout attempt. Please review your bag again.",
    );
  if (
    !["success", "failure", "pending", "stock-conflict"].includes(
      input.scenario,
    )
  )
    fail("INVALID_REQUEST", "Choose a valid payment simulation.");
  const requestFingerprint = JSON.stringify({
    lines: input.lines,
    zone: input.zone,
    promo: input.promo,
    scenario: input.scenario,
    quoteFingerprint: input.quoteFingerprint,
  });
  const attempt = Object.hasOwn(state.attempts, input.idempotencyKey)
    ? state.attempts[input.idempotencyKey]
    : undefined;
  if (attempt) {
    if (attempt.fingerprint !== requestFingerprint)
      fail(
        "IDEMPOTENCY_CONFLICT",
        "This attempt belongs to a different checkout. Review your bag before trying again.",
      );
    expireReservations(state, now);
    return state.orders.find((o) => o.id === attempt.orderId)!;
  }
  if (state.orders.length >= 100)
    fail("LIMIT_REACHED", "This demo session has reached its order limit.");
  const quote = quoteCart(
    state,
    catalog,
    input.lines,
    input.zone,
    input.promo,
    now,
  );
  if (quote.fingerprint !== input.quoteFingerprint)
    fail(
      "PRICE_CHANGED",
      "Your quote has changed. Review the updated totals before placing the demo order.",
    );
  if (input.scenario === "stock-conflict")
    fail(
      "STOCK_CONFLICT",
      `${quote.lines[0].title} became unavailable in this test scenario. Your bag is unchanged. Select another scenario to continue.`,
    );
  const status =
    input.scenario === "success"
      ? "confirmed"
      : input.scenario === "pending"
        ? "pending_payment"
        : "payment_failed";
  const order: DemoOrder = {
    ...quote,
    id,
    number: `DEMO-${String(state.orders.length + 1).padStart(4, "0")}`,
    createdAt: new Date(now).toISOString(),
    reservationExpiresAt:
      status === "pending_payment"
        ? new Date(now + 10 * 60 * 1000).toISOString()
        : null,
    status,
    payment:
      status === "confirmed"
        ? "paid"
        : status === "pending_payment"
          ? "pending"
          : "failed",
    fulfillment: "not_started",
    scenario: input.scenario,
    history: [
      {
        at: new Date(now).toISOString(),
        label:
          status === "confirmed"
            ? "Demo payment approved; order confirmed"
            : status === "pending_payment"
              ? "Demo payment pending; stock reserved for 10 minutes"
              : "Demo payment declined; no stock reserved",
      },
    ],
    mock: true,
  };
  state.orders.unshift(order);
  state.attempts[input.idempotencyKey] = {
    fingerprint: requestFingerprint,
    orderId: id,
  };
  return order;
}
export function transitionOrder(
  state: DemoState,
  id: string,
  action: "approve" | "decline" | "cancel",
  now: number,
): DemoOrder {
  expireReservations(state, now);
  const order = state.orders.find((o) => o.id === id);
  if (!order)
    fail("NOT_FOUND", "This order is not available in your demo session.");
  if (order!.status !== "pending_payment")
    fail("INVALID_TRANSITION", "Only a pending demo payment can be changed.");
  order!.status =
    action === "approve"
      ? "confirmed"
      : action === "decline"
        ? "payment_failed"
        : "cancelled";
  order!.payment =
    action === "approve" ? "paid" : action === "decline" ? "failed" : "unpaid";
  order!.reservationExpiresAt = null;
  order!.history.push({
    at: new Date(now).toISOString(),
    label:
      action === "approve"
        ? "Demo payment approved; order confirmed"
        : action === "decline"
          ? "Demo payment declined; stock released"
          : "Demo checkout cancelled; stock released",
  });
  return order!;
}
