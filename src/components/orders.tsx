"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Clock3, AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";
import { demoCommerce } from "@/lib/demo-client";
import { DEMO_CUSTOMER, type DemoOrder } from "@/lib/checkout-engine";
import { money } from "@/lib/catalog";
import { QuoteSummary } from "./checkout";
const statusLabel: Record<DemoOrder["status"], string> = {
  confirmed: "Confirmed",
  pending_payment: "Payment pending",
  payment_failed: "Payment declined",
  cancelled: "Cancelled",
  expired: "Reservation expired",
};
const date = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  }).format(new Date(value));
export function OrderView({ id }: { id: string }) {
  const [order, setOrder] = useState<DemoOrder | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [version, setVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    demoCommerce
      .order(id, controller.signal)
      .then((r) => setOrder(r.order))
      .catch((e) => {
        if (!controller.signal.aborted)
          setError(
            e instanceof Error ? e.message : "Unable to load this order.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id, version]);
  async function transition(action: "approve" | "decline" | "cancel") {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await demoCommerce.transition(id, action);
      setOrder(result.order);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Unable to update this demo order.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (loading)
    return (
      <div className="empty" role="status">
        Opening your demo order…
      </div>
    );
  if (!order)
    return (
      <div className="empty">
        <h1>Order unavailable.</h1>
        <p role="alert">{error}</p>
        <p className="caption">
          Orders belong to this browser session and reset when the demo server
          restarts.
        </p>
        <button
          className="button outline"
          onClick={() => setVersion((v) => v + 1)}
        >
          Try again
        </button>
        <p>
          <Link className="text-link" href="/account/orders">
            Your demo orders
          </Link>
        </p>
      </div>
    );
  const confirmed = order.status === "confirmed",
    pending = order.status === "pending_payment";
  return (
    <>
      <div className="order-heading">
        <div className={`order-icon ${confirmed ? "confirmed" : ""}`}>
          {confirmed ? (
            <Check size={30} />
          ) : pending ? (
            <Clock3 size={30} />
          ) : (
            <AlertCircle size={30} />
          )}
        </div>
        <p className="eyebrow">{order.number} / SIMULATION ONLY</p>
        <h1>
          {confirmed
            ? "Your demo order is in."
            : pending
              ? "A little pause."
              : "No payment was made."}
        </h1>
        <p>
          {confirmed
            ? "The simulated payment succeeded. No real charge, shipment, or email has been created."
            : pending
              ? "Your simulated payment is pending. The order is not confirmed yet."
              : "This demo order did not complete. You can explore the collection or try checkout again."}
        </p>
        <span className={`order-status status-${order.status}`}>
          {statusLabel[order.status]}
        </span>
      </div>
      <div className="order-layout">
        <div>
          <section className="order-section">
            <h2>The details.</h2>
            <dl className="order-facts">
              <div>
                <dt>Order</dt>
                <dd>{order.number}</dd>
              </div>
              <div>
                <dt>Placed</dt>
                <dd>{date(order.createdAt)} · Dhaka time</dd>
              </div>
              <div>
                <dt>Payment</dt>
                <dd>Demo · {order.payment}</dd>
              </div>
              <div>
                <dt>Delivery</dt>
                <dd>
                  {order.zone === "dhaka-demo"
                    ? "Dhaka demo zone"
                    : "Outside Dhaka demo zone"}
                  <br />
                  No real shipment
                </dd>
              </div>
            </dl>
          </section>
          <section className="order-section">
            <h2>Fictional delivery profile.</h2>
            <p>
              {DEMO_CUSTOMER.name}
              <br />
              {DEMO_CUSTOMER.email}
              <br />
              {DEMO_CUSTOMER.address}
            </p>
          </section>
          <section className="order-section">
            <h2>Order timeline.</h2>
            <ol className="order-timeline">
              {order.history.map((event, i) => (
                <li key={i}>
                  <strong>{event.label}</strong>
                  <time dateTime={event.at}>{date(event.at)}</time>
                </li>
              ))}
            </ol>
          </section>
          {pending && (
            <section className="simulation-controls">
              <p className="eyebrow">DEMO SCENARIO CONTROLS</p>
              <h2>Resolve the payment.</h2>
              <p>Test a payment response without a real payment provider.</p>
              <p className="caption">
                Reservation expires at {date(order.reservationExpiresAt!)}.
                Refresh to check expiry.
              </p>
              <div className="action-row">
                <button
                  className="button"
                  disabled={busy}
                  onClick={() => transition("approve")}
                >
                  Simulate approval
                </button>
                <button
                  className="button outline"
                  disabled={busy}
                  onClick={() => transition("decline")}
                >
                  Simulate decline
                </button>
                <button
                  className="text-link"
                  disabled={busy}
                  onClick={() => transition("cancel")}
                >
                  Cancel demo order
                </button>
              </div>
            </section>
          )}
          {error && (
            <div className="error-box" role="alert">
              {error}
            </div>
          )}
          <div className="action-row">
            <Link href="/account/orders" className="text-link">
              <ArrowLeft size={14} />
              Your demo orders
            </Link>
            <button
              className="text-link"
              disabled={busy}
              onClick={() => setVersion((v) => v + 1)}
            >
              <RefreshCw size={14} />
              Refresh status
            </button>
          </div>
        </div>
        <aside className="checkout-summary">
          <p className="eyebrow">THE ORDER SNAPSHOT</p>
          <QuoteSummary quote={order} />
          <Link
            className="button full"
            href={confirmed || pending ? "/shop" : "/checkout"}
          >
            {confirmed || pending
              ? "Keep exploring"
              : "Try demo checkout again"}
          </Link>
          <p className="caption">
            Prices and product details were captured when this demo order was
            placed. Orders remain available until the demo server restarts or
            the session expires.
          </p>
        </aside>
      </div>
    </>
  );
}
export function OrderHistory() {
  const [orders, setOrders] = useState<DemoOrder[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [version, setVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    demoCommerce
      .orders(controller.signal)
      .then((r) => setOrders(r.orders))
      .catch((e) => {
        if (!controller.signal.aborted)
          setError(
            e instanceof Error ? e.message : "Unable to load your demo orders.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [version]);
  return (
    <>
      <div className="page-heading">
        <p className="eyebrow">YOUR SHALIN SPACE / DEMO SESSION</p>
        <h1>Your everyday archive.</h1>
        <p>
          Orders from this browser’s demo session. No account registration
          required.
        </p>
      </div>
      <div className="account-layout">
        <aside className="account-nav">
          <p className="eyebrow">DEMO CUSTOMER</p>
          <p>{DEMO_CUSTOMER.email}</p>
          <Link className="active" href="/account/orders">
            Demo orders
          </Link>
          <Link href="/wishlist">Your wishlist</Link>
          <Link href="/cart">Your bag</Link>
          <p className="caption">
            A browser-session preview, not a real account. Authentication,
            profiles and address books are still to come.
          </p>
        </aside>
        <div>
          {loading ? (
            <p role="status">Loading your demo orders…</p>
          ) : error ? (
            <div className="error-box" role="alert">
              <p>{error}</p>
              <button
                className="button outline"
                onClick={() => setVersion((v) => v + 1)}
              >
                Try again
              </button>
            </div>
          ) : !orders.length ? (
            <div className="empty">
              <h2>Your first chapter is waiting.</h2>
              <p>Try the simulated checkout to see your orders here.</p>
              <Link href="/shop" className="button">
                Find your next piece
              </Link>
            </div>
          ) : (
            <div className="order-list">
              {orders.map((order) => (
                <Link
                  className="order-card"
                  key={order.id}
                  href={`/account/orders/${order.id}`}
                >
                  <div className="order-card-title">
                    <strong>{order.number}</strong>
                    <span className={`order-status status-${order.status}`}>
                      {statusLabel[order.status]}
                    </span>
                  </div>
                  <div className="order-card-body">
                    <div className="order-thumbnails">
                      {order.lines.slice(0, 3).map((line) => (
                        <img
                          key={line.skuId}
                          src={"/" + line.image}
                          alt={line.title}
                          width="70"
                          height="90"
                        />
                      ))}
                    </div>
                    <div>
                      <p>{date(order.createdAt)}</p>
                      <p>
                        {order.lines.reduce((n, l) => n + l.quantity, 0)} pieces
                        · {money(order.totalMinor)}
                      </p>
                      <span className="text-link">View demo order</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
          <p className="caption">
            Demo orders are held in server memory, isolated by a browser-session
            cookie. Server restarts clear the demo archive.
          </p>
        </div>
      </div>
    </>
  );
}
