import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { products, categories } from "@/lib/catalog";
import { CatalogView } from "@/components/catalog-view";
import { ProductDetail } from "@/components/product-detail";
import { FitExplorer } from "@/components/fit-explorer";
import { Bag, Wishlist } from "@/components/bag";
import { Checkout } from "@/components/checkout";
import { OrderView, OrderHistory } from "@/components/orders";
const copy: Record<string, { title: string; intro: string; body: string }> = {
  about: {
    title: "A point of view of your own.",
    intro: "Denim-first. Everyday-minded. Rooted in Bangladesh.",
    body: "SHALIN is a fashion project inspired by Bangladesh’s garment-making culture, with an emphasis on fit, fabric and comfort. This first collection preview is a place to explore silhouettes and build your own everyday wardrobe. Our verified production story and team details will be added before launch.",
  },
  materials: {
    title: "Know what you wear.",
    intro:
      "A closer look at fabric, construction, and the details that matter.",
    body: "The current catalog uses illustrative material references. Fiber composition, fabric weight, mill information, manufacturing origin and care guidance have not been verified. Product-specific disclosures will be published after supplier review. No environmental impact claims are made in this preview.",
  },
  "size-guide": {
    title: "Start with a good fit.",
    intro: "Compare a pair you already love.",
    body: "Lay a well-fitting garment flat. Measure the waistband from edge to edge and double it for the waist circumference. Measure the inseam from the crotch seam to the hem. Compare with the exact product’s garment chart when available. The new image catalog does not yet include matching verified measurement charts, so this preview cannot recommend a size. W and L labels represent illustrative waist and length options in inches.",
  },
  shipping: {
    title: "Shipping & delivery.",
    intro: "Delivery details are being prepared.",
    body: "Shipping zones, fees, delivery estimates and courier partners have not yet been approved. No real orders can be placed in this local preview.",
  },
  returns: {
    title: "Returns & exchanges.",
    intro: "A clear policy comes before a live checkout.",
    body: "Return eligibility, the returns window, exchange availability and refund processing are awaiting business approval. This preview does not create purchases or return requests.",
  },
  privacy: {
    title: "Your privacy.",
    intro: "This local preview keeps shopping state on your device.",
    body: "The bag and wishlist use browser local storage. The email preview form does not store or transmit your email. There is no live account service or payment processing. Clear browser site data to remove your saved bag and wishlist. A reviewed production privacy notice will be added before launch.",
  },
  terms: {
    title: "Preview terms.",
    intro: "Explore freely. No purchases are made here.",
    body: "Products, prices, stock and images are illustrative fixtures. This is a development preview, not a live retail service. Production terms will be published after business and legal review.",
  },
  contact: {
    title: "Let’s stay connected.",
    intro: "Official support details are on their way.",
    body: "A verified support email, social profiles and business contact details have not yet been provided. We will add them before the store opens. No messages can be sent through this preview.",
  },
  account: {
    title: "Your SHALIN space.",
    intro: "Account services are part of the next build stage.",
    body: "For now, your bag and wishlist are saved on this device. No credentials or personal details are collected. Account, order history and authentication simulation have not been implemented yet.",
  },
  journal: {
    title: "Notes on what we wear.",
    intro: "Fit, fabric, and the everyday.",
    body: "Explore our first editorial notes below.",
  },
  "journal/fit-notes": {
    title: "The fit is the feeling.",
    intro: "Start with silhouette, then find your size.",
    body: "Straight fits keep a relatively even line from thigh to hem. Relaxed fits give more room through the seat and thigh. Wide-leg fits use volume through the leg. These are general descriptions, not a promise of how a particular garment will fit. Compare the exact product’s measurements with a garment you already enjoy wearing.",
  },
  "journal/indigo-notes": {
    title: "The many shades of indigo.",
    intro: "One color family. Plenty of character.",
    body: "Raw-looking indigo, faded blues and dark washes can change the feeling of an everyday outfit. Explore the wash names and preview imagery in the collection. The current photographs are synthetic mock assets, so exact production colors and fabric details remain to be confirmed.",
  },
  "journal/everyday-rotation": {
    title: "Build your everyday rotation.",
    intro: "Start simple. Make it personal.",
    body: "Choose a silhouette you feel comfortable in. Pair it with a simple top, then change the proportions with an overshirt or jacket. A wardrobe can start with a handful of pieces that work together. Our complementary product edit is a styling suggestion; each piece is chosen and sized separately.",
  },
};
export default async function Page({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug = [] } = await params;
  const path = slug.join("/");
  if (slug[0] === "products") {
    const p = products.find((p) => p.slug === slug[1]);
    if (!p || slug.length !== 2) notFound();
    return <ProductDetail product={p} />;
  }
  if (path === "cart") return <Bag />;
  if (path === "wishlist") return <Wishlist />;
  if (path === "checkout") return <Checkout />;
  if (path === "account" || path === "account/orders") return <OrderHistory />;
  if (
    (slug[0] === "order" && slug[1] === "confirmation" && slug.length === 3) ||
    (slug[0] === "account" && slug[1] === "orders" && slug.length === 3)
  )
    return <OrderView id={slug[2]} />;
  if (path === "fit")
    return (
      <>
        <div className="page-heading">
          <p className="eyebrow">GOOD FIT. GOOD FEEL.</p>
          <h1>A fit for your way.</h1>
        </div>
        <FitExplorer />
      </>
    );
  if (
    path === "shop" ||
    (slug[0] === "shop" && categories.includes(slug[1]) && slug.length === 2) ||
    ["search", "bestsellers", "new-arrivals", "collections/everyday"].includes(
      path,
    )
  )
    return (
      <Suspense fallback={<p className="empty">Opening the wardrobe…</p>}>
        <div id="collection">
          <CatalogView
            category={slug[0] === "shop" ? slug[1] : undefined}
            title={
              path === "bestsellers"
                ? "The bestsellers edit."
                : path === "new-arrivals"
                  ? "The first collection."
                  : path === "search"
                    ? "Find your next everyday."
                    : path === "collections/everyday"
                      ? "The everyday edit."
                      : undefined
            }
          />
        </div>
      </Suspense>
    );
  const content = copy[path];
  if (!content) notFound();
  return (
    <article className="reading-page">
      <p className="eyebrow">
        SHALIN / {path.split("/")[0].replaceAll("-", " ")}
      </p>
      <h1>{content.title}</h1>
      <p className="lead">{content.intro}</p>
      <p>{content.body}</p>
      {path === "journal" ? (
        <div className="article-links">
          {Object.entries(copy)
            .filter(([k]) => k.startsWith("journal/"))
            .map(([key, c]) => (
              <Link key={key} href={`/${key}`}>
                {c.title}
              </Link>
            ))}
        </div>
      ) : (
        <Link className="text-link" href="/shop">
          Explore the wardrobe
        </Link>
      )}
    </article>
  );
}
