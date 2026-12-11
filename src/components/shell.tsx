"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Heart,
  UserRound,
  ShoppingBag,
  Menu,
  X,
  ArrowUpRight,
} from "lucide-react";
import { categories, label } from "@/lib/catalog";
import { useStore } from "./store";
export function Header() {
  const { cart } = useStore();
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const router = useRouter();
  const count = cart.reduce((s, l) => s + l.quantity, 0);
  useEffect(() => {
    setOpen(false);
  }, [path]);
  useEffect(() => {
    const d = dialog.current;
    if (open) {
      d?.showModal();
      document.body.style.overflow = "hidden";
    } else {
      d?.close();
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);
  return (
    <>
      <header className="header">
        <button
          className="menu-button"
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="main-menu"
          onClick={() => setOpen(true)}
        >
          <Menu size={22} aria-hidden="true" />
          <span>Menu</span>
        </button>
        <Link className="logo" href="/" aria-label="SHALIN home">
          <img
            src="/assets/logo/shalin-black.png"
            width="132"
            height="44"
            alt="SHALIN"
          />
        </Link>
        <div className="header-tools">
          <button aria-label="Search" onClick={() => setOpen(true)}>
            <Search size={19} />
          </button>
          <Link className="desktop-tool" aria-label="Wishlist" href="/wishlist">
            <Heart size={19} />
          </Link>
          <Link className="desktop-tool" aria-label="Account" href="/account">
            <UserRound size={19} />
          </Link>
          <Link
            className="bag-link"
            aria-label={`Shopping bag, ${count} items`}
            href="/cart"
          >
            <ShoppingBag size={19} />
            <span className="bag-count">{count}</span>
          </Link>
        </div>
      </header>
      <dialog
        id="main-menu"
        ref={dialog}
        className="menu-sheet"
        aria-label="Main menu"
        onCancel={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialog.current) setOpen(false);
        }}
      >
        <div className="sheet-inner">
          <div className="sheet-top">
            <h2 id="sheet-title">Menu</h2>
            <button aria-label="Close menu" onClick={() => setOpen(false)}>
              <X />
            </button>
          </div>
          <form
            action="/search"
            onSubmit={(event) => {
              event.preventDefault();
              const query = String(
                new FormData(event.currentTarget).get("q") || "",
              ).trim();
              setOpen(false);
              router.push(`/search?q=${encodeURIComponent(query)}`);
            }}
          >
            <label htmlFor="search">Find your next everyday piece</label>
            <div className="search-input">
              <input id="search" name="q" placeholder="Try straight denim" required />
              <button aria-label="Submit search">
                <Search />
              </button>
            </div>
          </form>
          <nav
            className="sheet-nav"
            aria-label="Main navigation"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) setOpen(false);
            }}
          >
            <small>DISCOVER</small>
            <Link href="/shop">Shop All</Link>
            <Link href="/new-arrivals">New Arrivals</Link>
            <Link href="/bestsellers">Bestsellers</Link>
            {[
              ["BOTTOMS", categories.slice(0, 6)],
              ["TOPS", categories.slice(6, 14)],
              ["OUTERWEAR", categories.slice(14)],
            ].map(([title, list]) => (
              <div className="nav-group" key={String(title)}>
                <small>{title}</small>
                {(list as string[]).map((c) => (
                  <Link key={c} href={`/shop/${c}`}>
                    {label(c)}
                  </Link>
                ))}
              </div>
            ))}
            <small>SHOP BY FIT</small>
            {[
              "Skinny",
              "Slim",
              "Regular",
              "Straight",
              "Relaxed",
              "Baggy",
              "Wide-Leg",
              "Tapered",
            ].map((f) => (
              <Link key={f} href={`/shop/jeans?fit=${f.toLowerCase()}`}>
                {f}
              </Link>
            ))}
            <small>EXPLORE</small>
            <Link href="/fit">Find Your Fit</Link>
            <Link href="/about">Our Story</Link>
            <Link href="/materials">Fabric &amp; Materials</Link>
            <Link href="/size-guide">Size Guide</Link>
            <Link href="/wishlist">Wishlist</Link>
            <Link href="/account">Account</Link>
          </nav>
        </div>
      </dialog>
    </>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="footer-top">
        <div>
          <p className="eyebrow">FROM DHAKA, WITH INDIVIDUALITY.</p>
          <h2>Wear it your way.</h2>
          <p>A denim-first wardrobe. A point of view of your own.</p>
        </div>
        <div>
          <h3>Explore</h3>
          <Link href="/shop">Shop all</Link>
          <Link href="/fit">Find your fit</Link>
          <Link href="/about">Our story</Link>
          <Link href="/journal">The journal</Link>
        </div>
        <div>
          <h3>Here to help</h3>
          <Link href="/size-guide">Size guide</Link>
          <Link href="/shipping">Shipping & delivery</Link>
          <Link href="/returns">Returns & exchanges</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div>
          <h3>The small print</h3>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <p className="muted">
            Local preview.
            <br />
            No live orders or payments.
          </p>
        </div>
      </div>
      <img
        className="footer-logo"
        src="/assets/logo/shalin-black.png"
        width="2048"
        height="682"
        alt="SHALIN"
      />
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} SHALIN</span>
        <span>BANGLADESH · BDT ৳</span>
        <a href="#main">
          BACK TO TOP <ArrowUpRight size={14} />
        </a>
      </div>
    </footer>
  );
}
