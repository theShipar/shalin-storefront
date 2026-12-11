"use client";
import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import { useStore } from "./store";
import { byId, money, products, skuLabel } from "@/lib/catalog";
import { cartTotal } from "@/lib/commerce";
import { ProductGrid } from "./product-card";
export function Wishlist() {
  const { wishlist, ready } = useStore();
  return (
    <>
      <div className="page-heading">
        <p className="eyebrow">YOUR PERSONAL EDIT</p>
        <h1>Saved for later.</h1>
      </div>
      {!ready ? (
        <p className="empty">Restoring your wishlist…</p>
      ) : wishlist.length ? (
        <ProductGrid items={products.filter((p) => wishlist.includes(p.id))} />
      ) : (
        <div className="empty">
          <h2>A little room for inspiration.</h2>
          <p>Save pieces you love with the heart on each product.</p>
          <Link href="/shop" className="button">
            Explore the wardrobe
          </Link>
        </div>
      )}
    </>
  );
}
export function Bag() {
  const { cart, quantity, ready } = useStore();
  return (
    <>
      <div className="page-heading">
        <p className="eyebrow">YOUR EVERYDAY, IN THE MAKING</p>
        <h1>Your bag.</h1>
      </div>
      {!ready ? (
        <p className="empty">Restoring your bag…</p>
      ) : !cart.length ? (
        <div className="empty">
          <h2>Your next everyday piece is out there.</h2>
          <p>Your bag is empty. Let’s find something that feels like you.</p>
          <Link className="button" href="/shop">
            Explore the wardrobe
          </Link>
        </div>
      ) : (
        <div className="bag-layout">
          <div>
            {cart.map((line) => {
              const p = byId(line.productId)!;
              const sku = p.variant.skus.find((s) => s.id === line.skuId)!;
              return (
                <div className="cart-line" key={line.skuId}>
                  <Link href={`/products/${p.slug}`}>
                    <img
                      src={"/" + p.variant.productPng}
                      alt={p.title}
                      width="140"
                      height="180"
                    />
                  </Link>
                  <div>
                    <Link href={`/products/${p.slug}`}>
                      <h2>{p.title}</h2>
                    </Link>
                    <p>
                      {p.variant.color} · {skuLabel(sku)}
                    </p>
                    <p>{money(p.variant.priceMinor)}</p>
                    <div className="quantity">
                      <button
                        aria-label={`Decrease ${p.title} quantity`}
                        onClick={() => quantity(line.skuId, line.quantity - 1)}
                      >
                        <Minus size={14} />
                      </button>
                      <span>{line.quantity}</span>
                      <button
                        aria-label={`Increase ${p.title} quantity`}
                        disabled={
                          line.quantity >= sku.stockOnHand - sku.reserved
                        }
                        onClick={() => quantity(line.skuId, line.quantity + 1)}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="line-end">
                    <button
                      aria-label={`Remove ${p.title}`}
                      onClick={() => quantity(line.skuId, 0)}
                    >
                      <X size={18} />
                    </button>
                    <span>{money(p.variant.priceMinor * line.quantity)}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <aside className="bag-summary">
            <p className="eyebrow">THE SUMMARY</p>
            <div>
              <span>Subtotal</span>
              <strong>{money(cartTotal(cart, products))}</strong>
            </div>
            <p>Shipping and taxes are not configured in this preview.</p>
            <Link href="/checkout" className="button full">
              Continue to demo checkout
            </Link>
            <p className="caption">
              Illustrative prices and stock. No real orders or payments.
            </p>
            <Link className="text-link" href="/shop">
              Keep exploring
            </Link>
          </aside>
        </div>
      )}
    </>
  );
}
