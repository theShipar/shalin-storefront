"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { products } from "@/lib/catalog";
import { validateCart, type CartLine } from "@/lib/commerce";
type Store = {
  cart: CartLine[];
  wishlist: string[];
  ready: boolean;
  add: (productId: string, skuId: string) => boolean;
  quantity: (skuId: string, n: number) => void;
  consume: (lines: CartLine[]) => void;
  toggleWish: (id: string) => void;
  message: string;
  notify: (s: string) => void;
};
const Context = createContext<Store | null>(null);
export const useStore = () => {
  const s = useContext(Context);
  if (!s) throw new Error("Missing StoreProvider");
  return s;
};
export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]),
    [wishlist, setWishlist] = useState<string[]>([]),
    [ready, setReady] = useState(false),
    [message, notify] = useState("");
  useEffect(() => {
    try {
      const raw: unknown = JSON.parse(
        localStorage.getItem("shalin-cart-v1") || "[]",
      );
      if (Array.isArray(raw))
        setCart(
          validateCart(
            raw.filter(
              (x) =>
                x &&
                typeof x.productId === "string" &&
                typeof x.skuId === "string" &&
                typeof x.quantity === "number",
            ),
            products,
          ),
        );
      const w: unknown = JSON.parse(
        localStorage.getItem("shalin-wishlist-v1") || "[]",
      );
      if (Array.isArray(w))
        setWishlist(
          w.filter(
            (id): id is string =>
              typeof id === "string" && products.some((p) => p.id === id),
          ),
        );
    } catch {
      notify("Saved bag could not be restored. You can start a new bag.");
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("shalin-cart-v1", JSON.stringify(cart));
        localStorage.setItem("shalin-wishlist-v1", JSON.stringify(wishlist));
      } catch {
        notify("Storage is unavailable. Your bag will last for this visit.");
      }
  }, [cart, wishlist, ready]);
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => notify(""), 4000);
      return () => clearTimeout(t);
    }
  }, [message]);
  const add = (productId: string, skuId: string) => {
    const p = products.find((p) => p.id === productId),
      sku = p?.variant.skus.find((s) => s.id === skuId);
    const current = cart.find((l) => l.skuId === skuId)?.quantity || 0;
    if (!sku || current >= sku.stockOnHand - sku.reserved) {
      notify("No more of this size is available in the demo stock.");
      return false;
    }
    setCart((prev) =>
      validateCart([...prev, { productId, skuId, quantity: 1 }], products),
    );
    notify("Added to your bag.");
    return true;
  };
  return (
    <Context.Provider
      value={{
        cart,
        wishlist,
        ready,
        add,
        quantity: (skuId, n) =>
          setCart((prev) =>
            validateCart(
              prev.map((l) => (l.skuId === skuId ? { ...l, quantity: n } : l)),
              products,
            ),
          ),
        consume: (lines) =>
          setCart((prev) =>
            validateCart(
              prev.map((line) => ({
                ...line,
                quantity:
                  line.quantity -
                  (lines.find((ordered) => ordered.skuId === line.skuId)
                    ?.quantity || 0),
              })),
              products,
            ),
          ),
        toggleWish: (id) =>
          setWishlist((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
          ),
        message,
        notify,
      }}
    >
      {children}
      <div role="status" className={`toast ${message ? "visible" : ""}`}>
        {message}
      </div>
    </Context.Provider>
  );
}
