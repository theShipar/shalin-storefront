import Link from "next/link";
export default function NotFound() {
  return (
    <div className="empty">
      <p className="eyebrow">404 / A WRONG TURN</p>
      <h1>Let’s get you back.</h1>
      <p>We couldn’t find that page.</p>
      <Link className="button" href="/shop">
        Explore the wardrobe
      </Link>
    </div>
  );
}
