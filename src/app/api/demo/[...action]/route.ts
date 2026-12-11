import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { products } from "@/lib/catalog";
import {
  CheckoutError,
  createDemoState,
  expireReservations,
  quoteCart,
  placeOrder,
  transitionOrder,
  type DemoState,
  type Scenario,
} from "@/lib/checkout-engine";
import type { CartLine } from "@/lib/commerce";
export const runtime = "nodejs";
// Demo-only process store. Every record is scoped to an opaque HttpOnly session.
// Orders survive refresh, but are intentionally cleared by a server restart.
const sessions = new Map<string, { state: DemoState; lastSeen: number }>();
const maxAge = 24 * 60 * 60;
async function session() {
  const jar = await cookies();
  let id = jar.get("shalin-demo-session")?.value;
  const now = Date.now();
  for (const [key, value] of sessions)
    if (now - value.lastSeen > maxAge * 1000) sessions.delete(key);
  if (!id || !sessions.has(id)) {
    if (sessions.size >= 500)
      throw new CheckoutError(
        "LIMIT_REACHED",
        "The demo server is busy. Try again later.",
      );
    id = randomUUID();
    sessions.set(id, { state: createDemoState(), lastSeen: now });
    jar.set("shalin-demo-session", id, {
      httpOnly: true,
      sameSite: "strict",
      path: "/",
      maxAge,
    });
  }
  const result = sessions.get(id)!;
  result.lastSeen = now;
  expireReservations(result.state, now);
  return result.state;
}
function response(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
function errorResponse(error: unknown) {
  if (error instanceof CheckoutError)
    return response(
      { error: error.message, code: error.code },
      error.code === "NOT_FOUND"
        ? 404
        : error.code === "LIMIT_REACHED"
          ? 429
          : 409,
    );
  return response(
    {
      error:
        "The demo service could not complete this request. Please try again.",
      code: "SERVICE_ERROR",
    },
    500,
  );
}
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ action: string[] }> },
) {
  try {
    const { action } = await params;
    const state = await session();
    if (action.length === 1 && action[0] === "orders")
      return response({ orders: state.orders });
    if (action.length === 2 && action[0] === "orders") {
      const order = state.orders.find((o) => o.id === action[1]);
      if (!order)
        throw new CheckoutError(
          "NOT_FOUND",
          "This order is not available in your demo session.",
        );
      return response({ order });
    }
    return response({ error: "Demo endpoint not found." }, 404);
  } catch (error) {
    return errorResponse(error);
  }
}
export async function POST(
  request: Request,
  { params }: { params: Promise<{ action: string[] }> },
) {
  try {
    const origin = request.headers.get("origin");
    // Next's internal URL may use its bind address (0.0.0.0). Compare against
    // the public Host header that the browser actually used instead.
    let sameOrigin = false;
    try {
      const source = new URL(origin || "");
      sameOrigin =
        ["http:", "https:"].includes(source.protocol) &&
        source.host === request.headers.get("host") &&
        request.headers.get("sec-fetch-site") !== "cross-site";
    } catch {
      /* Missing or malformed origins are rejected below. */
    }
    if (!sameOrigin)
      return response(
        { error: "This demo request must come from the storefront." },
        403,
      );
    const text = await request.text();
    if (text.length > 25000)
      return response({ error: "Request is too large." }, 413);
    let body: Record<string, unknown>;
    try {
      const parsed: unknown = JSON.parse(text);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
        throw new Error();
      body = parsed as Record<string, unknown>;
    } catch {
      return response({ error: "Invalid request format." }, 400);
    }
    const { action } = await params;
    const state = await session();
    await new Promise((resolve) => setTimeout(resolve, 200));
    if (
      action.length === 1 &&
      (action[0] === "quote" || action[0] === "checkout")
    ) {
      if (
        !Array.isArray(body.lines) ||
        typeof body.zone !== "string" ||
        typeof body.promo !== "string"
      )
        return response(
          { error: "Review the bag and choose a delivery scenario." },
          400,
        );
      // Domain validation checks every line and derives prices exclusively from the catalog.
      if (action[0] === "quote")
        return response({
          quote: quoteCart(
            state,
            products,
            body.lines as CartLine[],
            body.zone,
            body.promo,
            Date.now(),
          ),
        });
      if (
        typeof body.idempotencyKey !== "string" ||
        typeof body.quoteFingerprint !== "string" ||
        typeof body.scenario !== "string"
      )
        return response({ error: "Review your quote before continuing." }, 400);
      return response({
        order: placeOrder(
          state,
          products,
          {
            lines: body.lines as CartLine[],
            zone: body.zone,
            promo: body.promo,
            idempotencyKey: body.idempotencyKey,
            quoteFingerprint: body.quoteFingerprint,
            scenario: body.scenario as Scenario,
          },
          Date.now(),
          randomUUID(),
        ),
      });
    }
    if (
      action.length === 2 &&
      action[0] === "orders" &&
      ["approve", "decline", "cancel"].includes(String(body.action))
    )
      return response({
        order: transitionOrder(
          state,
          action[1],
          body.action as "approve" | "decline" | "cancel",
          Date.now(),
        ),
      });
    return response({ error: "Demo endpoint not found." }, 404);
  } catch (error) {
    return errorResponse(error);
  }
}
