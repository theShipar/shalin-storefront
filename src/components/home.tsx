"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { products } from "@/lib/catalog";
import { ProductGrid } from "./product-card";
import { FitExplorer } from "./fit-explorer";
const categoryTiles = [
  ["Jeans", "/shop/jeans", 0],
  ["Trousers", "/shop/trousers", 15],
  ["Cargo", "/shop/cargo-pants", 13],
  ["Wide-leg", "/shop/jeans?fit=wide-leg", 4],
  ["Relaxed fit", "/shop/jeans?fit=relaxed", 3],
  ["Straight fit", "/shop/jeans?fit=straight", 2],
] as const;
export function Home() {
  const [limit, setLimit] = useState(16),
    [signup, setSignup] = useState(false);
  return (
    <>
      <section className="campaign-hero">
        <img
          className="campaign-hero-media"
          src="/assets/hero/campaign-hero-2800.webp"
          srcSet="/assets/hero/campaign-hero-1200.webp 1200w, /assets/hero/campaign-hero-2800.webp 2800w"
          sizes="100vw"
          alt="Five people in denim jackets and jeans dance in a bright, bare loft room."
          width="2800"
          height="1867"
          fetchPriority="high"
        />
        <span className="campaign-grain" aria-hidden="true" />
        <div className="hero-tear" aria-hidden="true">
          <img src="/assets/hero/paper-tear.svg" alt="" width="1200" height="120" />
        </div>
        <div className="campaign-copy">
          <h1>
            Denim. <br />
            Done right.
          </h1>
          <p className="hero-sub">
            Exceptional fabrics. Considered fits. Uncompromising craftsmanship.
          </p>
          <Link href="/shop" className="hero-cta">
            Shop the collection <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <section className="category-section">
        <div className="section-heading">
          <div>
            <h2>Shop by category</h2>
          </div>
          <Link className="text-link" href="/shop">
            Shop all pieces <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="category-grid">
          {categoryTiles.map(([name, url, i]) => (
            <Link key={name} href={url}>
              <div>
                <img
                  src={"/" + products[i].variant.productPng}
                  alt={name}
                  width="250"
                  height="320"
                  loading="lazy"
                />
              </div>
              <span>
                {name}
                <ArrowUpRight size={16} />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="section featured">
        <div className="section-heading">
          <div>
            <h2>The bestsellers edit</h2>
          </div>
          <div>
            <Link className="text-link" href="/bestsellers">
              Explore the edit <ArrowUpRight size={16} />
            </Link>
            <p className="caption">
              Curated demo selection, not sales rankings.
            </p>
          </div>
        </div>
        <ProductGrid items={products.slice(0, limit)} />
        {limit < products.length && (
          <div className="load-more">
            <button
              className="button outline"
              onClick={() => setLimit(Math.min(limit + 16, products.length))}
            >
              Load more pieces
            </button>
          </div>
        )}
      </section>
      <section className="edition">
        <div className="edition-copy">
          <h2>
            A little raw.
            <br />A lot of <em>you.</em>
          </h2>
          <p>
            Deep indigo. Easy silhouettes. A wardrobe that leaves room for your
            own point of view.
          </p>
          <Link className="button light" href="/collections/everyday">
            Meet the everyday edit <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="edition-board">
          <span className="paper-label">THE EVERYDAY UNIFORM</span>
          <div className="edition-paper">
            <span>FIELD NOTES / DENIM</span>
            <Link href={`/products/${products[0].slug}`}>
              <img
                src={"/" + products[0].variant.productPng}
                alt={products[0].title}
                width="360"
                height="480"
                loading="lazy"
              />
            </Link>
            <span>01. RAW INDIGO — STRAIGHT FIT</span>
          </div>
          <div className="edition-caption">
            Made for
            <br />
            <em>your rhythm.</em>
          </div>
        </div>
      </section>
      <FitExplorer />
      <section className="outfit">
        <div className="outfit-editorial">
          <h2>
            Less thinking.
            <br />
            <em>More living.</em>
          </h2>
          <div className="outfit-cutouts">
            {[
              products[0],
              products.find((p) => p.category === "t-shirts")!,
            ].map((p) => (
              <Link key={p.id} href={`/products/${p.slug}`}>
                <img
                  src={"/" + p.variant.productPng}
                  alt={p.title}
                  width="220"
                  height="300"
                  loading="lazy"
                />
              </Link>
            ))}
          </div>
          <span className="caption">ILLUSTRATIVE STYLING EDIT</span>
        </div>
        <div className="outfit-products">
          <div className="section-heading">
            <h2>Complete the look.</h2>
          </div>
          <ProductGrid
            items={products
              .filter((p) => products[0].completeLook.includes(p.id))
              .slice(0, 2)}
          />
        </div>
      </section>
      <section className="brand-story">
        <h2>
          Born from denim.
          <br />
          Inspired by <em>everyday life.</em>
        </h2>
        <div>
          <p>
            SHALIN is a denim-first fashion project inspired by Bangladesh’s
            garment-making culture. We’re shaping a wardrobe around fit, fabric,
            and the freedom to wear things your way.
          </p>
          <Link className="text-link" href="/about">
            This is SHALIN <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
      <section className="details-section">
        <div className="fabric-study" aria-hidden="true">
          <span className="fabric-stitch" />
          <span className="fabric-label">A STUDY IN INDIGO</span>
        </div>
        <div>
          <h2>
            Look a<br />
            little <em>closer.</em>
          </h2>
          <p>
            The weave. The wash. The way a seam follows a silhouette. Explore
            the details behind a denim wardrobe.
          </p>
          <p className="caption">
            Textile illustration. Product-specific material facts are awaiting
            verification.
          </p>
          <Link className="text-link" href="/materials">
            Fabric & materials <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
      <section className="community section">
        <div className="section-heading">
          <div>
            <h2>Different people. Same spirit.</h2>
          </div>
          <p className="muted">The next chapter is yours.</p>
        </div>
        <div className="community-note">
          <span className="community-word">Your way.</span>
          <div>
            <p>A space for real people and their everyday SHALIN stories.</p>
            <p className="caption">
              Community submissions open after launch. No customer images or
              reviews have been published yet.
            </p>
          </div>
        </div>
      </section>
      <section className="journal section">
        <div className="section-heading">
          <div>
            <h2>The SHALIN Journal.</h2>
          </div>
          <Link className="text-link" href="/journal">
            View the journal <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="journal-grid">
          {[
            [
              "The fit is the feeling.",
              "A starting point for finding your silhouette.",
              "fit-notes",
              "FIT NOTES",
            ],
            [
              "The many shades of indigo.",
              "A small introduction to a denim essential.",
              "indigo-notes",
              "DENIM CULTURE",
            ],
            [
              "Build your everyday rotation.",
              "Start simple. Make it personal.",
              "everyday-rotation",
              "THE WARDROBE",
            ],
          ].map(([title, description, slug, tag], i) => (
            <Link key={slug} href={`/journal/${slug}`}>
              <div className={`journal-cover cover-${i}`}>
                <span>{tag}</span>
                <strong>
                  {i === 0 ? (
                    <>
                      Good
                      <br />
                      <em>fit.</em>
                    </>
                  ) : i === 1 ? (
                    <>
                      Into the
                      <br />
                      <em>blue.</em>
                    </>
                  ) : (
                    <>
                      On
                      <br />
                      <em>repeat.</em>
                    </>
                  )}
                </strong>
                <span>SHALIN JOURNAL</span>
              </div>

              <h3>{title}</h3>
              <p>{description}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="newsletter">
        <div>
          <h2>Stay in the loop.</h2>
          <p>New chapters, new pieces, and notes from SHALIN.</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSignup(true);
          }}
        >
          <label htmlFor="newsletter">Your email address</label>
          <div className="newsletter-field">
            <input
              type="email"
              id="newsletter"
              required
              placeholder="you@example.com"
              disabled={signup}
            />
            <button
              type="submit"
              aria-label="Join the preview list"
              disabled={signup}
            >
              <ArrowUpRight />
            </button>
          </div>
          <p className="caption" role="status">
            {signup ? (
              "Preview complete. Your email was not saved or sent."
            ) : (
              <>
                Preview form only. No subscription is created. Read our{" "}
                <Link href="/privacy">privacy notice</Link>.
              </>
            )}
          </p>
        </form>
      </section>
    </>
  );
}
