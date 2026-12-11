"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, LockKeyhole } from "lucide-react";
import { useStore } from "./store";
import { money } from "@/lib/catalog";
import { demoCommerce } from "@/lib/demo-client";
import {
  DEMO_CUSTOMER,
  type Quote,
  type Scenario,
} from "@/lib/checkout-engine";
export function QuoteSummary({ quote }: { quote: Quote }) {
  return (
    <>
      <div className="checkout-items">
        {quote.lines.map((line) => (
          <div key={line.skuId}>
            <img
              src={"/" + line.image}
              alt={line.title}
              width="65"
              height="86"
            />
            <div>
              <strong>{line.title}</strong>
              <p>
                {line.color} · {line.size}
              </p>
              <span>Qty {line.quantity}</span>
            </div>
            <span>{money(line.unitPriceMinor * line.quantity)}</span>
          </div>
        ))}
      </div>
      <dl className="price-breakdown">
        <div>
          <dt>Subtotal</dt>
          <dd>{money(quote.subtotalMinor)}</dd>
        </div>
        {quote.discountMinor > 0 && (
          <div>
            <dt>Demo discount ({quote.promo})</dt>
            <dd>− {money(quote.discountMinor)}</dd>
          </div>
        )}
        <div>
          <dt>Demo delivery fee</dt>
          <dd>{money(quote.shippingMinor)}</dd>
        </div>
        <div>
          <dt>Demo tax (not configured)</dt>
          <dd>{money(quote.taxMinor)}</dd>
        </div>
        <div className="grand-total">
          <dt>Total · BDT</dt>
          <dd>{money(quote.totalMinor)}</dd>
        </div>
      </dl>
    </>
  );
}
export function Checkout() {
  const { cart, ready, consume } = useStore();
  const router = useRouter();
  const [zone, setZone] = useState("dhaka-demo"),
    [promo, setPromo] = useState(""),
    [scenario, setScenario] = useState<Scenario>("success"),
    [acknowledged, setAcknowledged] = useState(false),
    [quote, setQuote] = useState<Quote | null>(null),
    [quoteInput, setQuoteInput] = useState(""),
    [busy, setBusy] = useState<"quote" | "place" | null>(null),
    [error, setError] = useState("");
  const busyRef = useRef(false),
    errorRef = useRef<HTMLDivElement>(null);
  const attemptRef = useRef<{ signature: string; key: string } | null>(null);
  const signature = JSON.stringify({
    cart,
    zone,
    promo: promo.trim().toUpperCase(),
  });
  const currentQuote = quoteInput === signature ? quote : null;
  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);
  async function review() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy("quote");
    setError("");
    try {
      const result = await demoCommerce.quote(cart, zone, promo);
      setQuote(result.quote);
      setQuoteInput(signature);
    } catch (e) {
      setQuote(null);
      setError(
        e instanceof Error ? e.message : "Unable to load a quote. Try again.",
      );
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }
  async function place() {
    if (busyRef.current || !currentQuote || !acknowledged) return;
    busyRef.current = true;
    setBusy("place");
    setError("");
    const input = {
      lines: cart,
      zone,
      promo,
      scenario,
      quoteFingerprint: currentQuote.fingerprint,
    };
    const requestSignature = JSON.stringify(input);
    let idempotencyKey =
      attemptRef.current?.signature === requestSignature
        ? attemptRef.current.key
        : crypto.randomUUID();
    try {
      const saved = JSON.parse(
        sessionStorage.getItem("shalin-checkout-attempt") || "null",
      );
      if (
        saved?.signature === requestSignature &&
        typeof saved.key === "string"
      )
        idempotencyKey = saved.key;
      sessionStorage.setItem(
        "shalin-checkout-attempt",
        JSON.stringify({ signature: requestSignature, key: idempotencyKey }),
      );
    } catch {
      /* In-memory requests remain serialized if storage is unavailable. */
    }
    attemptRef.current = { signature: requestSignature, key: idempotencyKey };
    try {
      const { order } = await demoCommerce.place({ ...input, idempotencyKey });
      if (order.status === "confirmed" || order.status === "pending_payment")
        consume(order.lines);
      try {
        sessionStorage.removeItem("shalin-checkout-attempt");
      } catch {}
      attemptRef.current = null;
      router.push(`/order/confirmation/${order.id}`);
    } catch (e) {
      setError(
        (e instanceof Error ? e.message : "The order could not be confirmed.") +
          " Your bag is unchanged. Retrying uses the same checkout attempt.",
      );
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }
  if (!ready)
    return (
      <div className="empty" role="status">
        Restoring your bag…
      </div>
    );
  if (!cart.length)
    return (
      <div className="empty">
        <p className="eyebrow">THE CHECKOUT</p>
        <h1>A good place to begin.</h1>
        <p>Add a piece to your bag to try the demo checkout.</p>
        <Link className="button" href="/shop">
          Explore the wardrobe
        </Link>
        <p>
          <Link className="text-link" href="/account/orders">
            View your demo orders
          </Link>
        </p>
      </div>
    );
  return (
    <>
      <div className="page-heading checkout-heading">
        <Link className="text-link" href="/cart">
          <ArrowLeft size={14} />
          Back to your bag
        </Link>
        <h1>The final details.</h1>
        <p>Try the full journey. Every order and payment here is simulated.</p>
      </div>
      <div className="checkout-layout">
        <div>
          <div className="demo-notice">
            <LockKeyhole size={19} />
            <div>
              <strong>You’re in demo checkout.</strong>
              <p>
                Use the fictional details below. No real payment, delivery,
                email, or SMS will occur.
              </p>
            </div>
          </div>
          {error && (
            <div
              className="error-box"
              role="alert"
              tabIndex={-1}
              ref={errorRef}
            >
              {error}
              <p>
                <Link className="text-link" href="/cart">
                  Review your bag
                </Link>
              </p>
            </div>
          )}
          <fieldset disabled={busy !== null} className="checkout-block">
            <legend>
              <span>01</span>Contact & delivery
            </legend>
            <div className="fixture-address">
              <strong>{DEMO_CUSTOMER.name}</strong>
              <p>
                {DEMO_CUSTOMER.email}
                <br />
                {DEMO_CUSTOMER.address}
              </p>
              <span className="caption">
                Fictional checkout profile · personal information is not
                collected.
              </span>
            </div>
            <label htmlFor="zone">Delivery test zone</label>
            <select
              id="zone"
              value={zone}
              onChange={(e) => setZone(e.target.value)}
            >
              <option value="dhaka-demo">
                Dhaka demo zone — ৳60 fixture fee
              </option>
              <option value="outside-demo">
                Outside Dhaka demo zone — ৳120 fixture fee
              </option>
              <option value="unsupported">
                Unsupported zone — test unavailable delivery
              </option>
            </select>
            <p className="caption">
              Test fees only. Actual shipping zones, fees and timelines remain
              unapproved.
            </p>
          </fieldset>
          <fieldset disabled={busy !== null} className="checkout-block">
            <legend>
              <span>02</span>Payment simulation
            </legend>
            <p>No card, mobile wallet, or banking details are required.</p>
            <div className="scenario-options">
              {(
                [
                  [
                    "success",
                    "Successful payment",
                    "Confirm a demo order and consume its stock.",
                  ],
                  [
                    "failure",
                    "Declined payment",
                    "Keep your bag and show a failed payment.",
                  ],
                  [
                    "pending",
                    "Pending payment",
                    "Reserve stock and try resolving the payment.",
                  ],
                  [
                    "stock-conflict",
                    "Stock changed",
                    "Test an inventory conflict before placing an order.",
                  ],
                ] as const
              ).map(([value, title, description]) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="scenario"
                    value={value}
                    checked={scenario === value}
                    onChange={() => setScenario(value)}
                  />
                  <span>
                    <strong>{title}</strong>
                    <small>{description}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset disabled={busy !== null} className="checkout-block">
            <legend>
              <span>03</span>Review your order
            </legend>
            <label htmlFor="promo">Demo promo code (optional)</label>
            <div className="promo-field">
              <input
                id="promo"
                value={promo}
                onChange={(e) => setPromo(e.target.value)}
                placeholder="DEMO10"
                autoComplete="off"
                maxLength={30}
              />
              <button className="button outline" onClick={review}>
                {busy === "quote"
                  ? "Checking…"
                  : currentQuote
                    ? "Refresh quote"
                    : "Calculate total"}
              </button>
            </div>
            <p className="caption">
              DEMO10 gives a fixture 10% discount on a subtotal of ৳1,000 or
              more.
            </p>
            <label className="demo-acknowledgment">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
              />
              <span>
                I understand this is a simulation and no real order or payment
                will be made.
              </span>
            </label>
          </fieldset>
        </div>
        <aside className="checkout-summary">
          <p className="eyebrow">YOUR EVERYDAY EDIT</p>
          <h2>Order summary.</h2>
          {currentQuote ? (
            <>
              <QuoteSummary quote={currentQuote} />
              <p className="quote-verified">
                <Check size={14} />
                Prices and availability checked by the demo server.
              </p>
            </>
          ) : (
            <div className="quote-empty">
              <p>Review the delivery zone and calculate your total.</p>
              <p className="caption">
                We’ll check stock and calculate all amounts from the demo
                catalog.
              </p>
            </div>
          )}
          <button
            className="button full"
            disabled={busy !== null || !currentQuote || !acknowledged}
            onClick={place}
          >
            {busy === "place" ? "Placing demo order…" : "Place demo order"}
            {currentQuote && <span>{money(currentQuote.totalMinor)}</span>}
          </button>
          <p className="caption" role="status">
            {busy === "quote"
              ? "Checking inventory and totals…"
              : !currentQuote
                ? "Calculate your total to continue."
                : !acknowledged
                  ? "Acknowledge the demo notice to continue."
                  : "No real payment will be collected."}
          </p>
        </aside>
      </div>
    </>
  );
}
