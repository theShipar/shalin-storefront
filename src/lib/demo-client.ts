import type { CartLine } from "./commerce";
import type { DemoOrder, Quote, Scenario } from "./checkout-engine";
export async function demoRequest<T>(
  path: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(`/api/demo/${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers:
      body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    signal,
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(
      typeof data.error === "string"
        ? data.error
        : "The demo request failed. Please try again.",
    );
  return data as T;
}
export const demoCommerce = {
  quote: (
    lines: CartLine[],
    zone: string,
    promo: string,
    signal?: AbortSignal,
  ) => demoRequest<{ quote: Quote }>("quote", { lines, zone, promo }, signal),
  place: (input: {
    lines: CartLine[];
    zone: string;
    promo: string;
    scenario: Scenario;
    quoteFingerprint: string;
    idempotencyKey: string;
  }) => demoRequest<{ order: DemoOrder }>("checkout", input),
  orders: (signal?: AbortSignal) =>
    demoRequest<{ orders: DemoOrder[] }>("orders", undefined, signal),
  order: (id: string, signal?: AbortSignal) =>
    demoRequest<{ order: DemoOrder }>(
      `orders/${encodeURIComponent(id)}`,
      undefined,
      signal,
    ),
  transition: (id: string, action: "approve" | "decline" | "cancel") =>
    demoRequest<{ order: DemoOrder }>(`orders/${encodeURIComponent(id)}`, {
      action,
    }),
};
