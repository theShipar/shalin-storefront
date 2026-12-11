"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { products } from "@/lib/catalog";
const descriptions: Record<string, string> = {
  Straight:
    "An even line from thigh to hem. Easy to wear, easy to make your own.",
  Slim: "A closer silhouette through the leg, with a clean, narrow finish.",
  Relaxed: "More room through the seat and thigh. An easy everyday silhouette.",
  Baggy:
    "A generous shape with room to move. Let the proportions do the talking.",
  "Wide-Leg":
    "Volume through the leg with an open hem. A statement in simplicity.",
  Flare: "A fitted upper leg that opens out towards the hem.",
  Barrel: "A rounded leg silhouette that curves back towards the ankle.",
};
export function FitExplorer({ compact = false }: { compact?: boolean }) {
  const [gender, setGender] = useState("male"),
    [index, setIndex] = useState(0);
  const options = products
    .filter(
      (p) =>
        p.category === "jeans" &&
        p.gender === gender &&
        p.assetReview === "preview-ready",
    )
    .filter((p, i, arr) => arr.findIndex((x) => x.fit === p.fit) === i);
  const current = options[Math.min(index, options.length - 1)];
  if (!current) return null;
  return (
    <section className={`fit-explorer ${compact ? "compact" : ""}`}>
      <div className="fit-top">
        <div>
          <p className="eyebrow">THE FIT INDEX</p>
          <h2>Find your kind of fit.</h2>
        </div>
        <div className="segments">
          {[
            ["male", "Men"],
            ["female", "Women"],
          ].map(([value, title]) => (
            <button
              key={value}
              aria-pressed={gender === value}
              onClick={() => {
                setGender(value);
                setIndex(0);
              }}
            >
              {title}
            </button>
          ))}
        </div>
      </div>
      <div className="fit-stage">
        <button
          className="square"
          aria-label="Previous fit"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          <ArrowLeft size={18} />
        </button>
        <div
          key={current.id}
          className="fit-models fit-change"
          style={
            {
              "--shift": gender === "male" ? "-14px" : "14px",
            } as React.CSSProperties
          }
        >
          {[options[index - 1], current, options[index + 1]].map((p, i) => (
            <div key={i} className={i === 1 ? "current" : "adjacent"}>
              {p && (
                <img
                  src={"/" + p.variant.modelHover}
                  alt={i === 1 ? `${p.fit} fit preview` : ""}
                  width="600"
                  height="800"
                  loading="lazy"
                />
              )}
            </div>
          ))}
        </div>
        <div className="fit-description">
          <span className="eyebrow">
            {String(index + 1).padStart(2, "0")} / THE SILHOUETTE
          </span>
          <h3>{current.fit}</h3>
          <p>
            {descriptions[current.fit] ||
              "Explore this silhouette in the collection."}
          </p>
          <Link
            className="text-link"
            href={`/shop/jeans?fit=${current.fit.toLowerCase()}&gender=${gender}#collection`}
          >
            Shop {current.fit.toLowerCase()}
          </Link>
          <p className="caption">
            Illustrative fit imagery. Actual garment measurements pending.
          </p>
        </div>
        <button
          className="square"
          aria-label="Next fit"
          disabled={index >= options.length - 1}
          onClick={() => setIndex(index + 1)}
        >
          <ArrowRight size={18} />
        </button>
      </div>
      <div className="fit-spectrum">
        {options.map((p, i) => (
          <button
            key={p.id}
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
          >
            <img
              src={"/" + p.variant.productPng}
              alt=""
              width="40"
              height="56"
              loading="lazy"
            />
            <span>{p.fit}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
