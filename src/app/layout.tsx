import { RouteMotion } from "@/components/route-motion";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist } from "next/font/google";
import { StoreProvider } from "@/components/store";
import { Header, Footer } from "@/components/shell";
import "@/styles/tokens.css";
import "@/styles/globals.css";
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});
const clash = localFont({
  src: "../fonts/ClashGrotesk-Variable.woff2",
  variable: "--font-clash",
  weight: "200 700",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});
export const metadata: Metadata = {
  title: { default: "SHALIN — Denim. Your way.", template: "%s | SHALIN" },
  description:
    "Explore the SHALIN denim-first wardrobe. A local preview with illustrative products and pricing.",
  robots: { index: false, follow: false },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geist.variable} ${clash.variable}`}
    >
      <body>
        <StoreProvider>
          <RouteMotion />
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
