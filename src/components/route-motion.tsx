"use client";
import { useEffect } from "react";

export function RouteMotion() {
  useEffect(() => {
    const media = (url: string | null) => {
      if (!url || matchMedia("(prefers-reduced-motion: reduce)").matches)
        return;
      const path = new URL(url, location.href).pathname;
      if (!path.startsWith("/products/")) return;
      if (location.pathname === path)
        return document.querySelector<HTMLElement>(".pdp-gallery>div");
      const cards = Array.from(
        document.querySelectorAll<HTMLAnchorElement>("a.product-link"),
      ).filter((a) => a.pathname === path);
      return (
        cards.find((a) => a.matches(":focus,:hover")) ||
        cards.find(
          (a) =>
            a.getBoundingClientRect().bottom > 0 &&
            a.getBoundingClientRect().top < innerHeight,
        )
      )?.querySelector<HTMLElement>(".product-media");
    };
    type TransitionEvent = Event & {
      viewTransition?: ViewTransition;
      activation?: {
        entry?: { url: string | null };
        from?: { url: string | null };
      };
    };
    const tag = (event: TransitionEvent, url: string | null) => {
      const el = media(url);
      if (!el || !event.viewTransition) return;
      el.style.viewTransitionName = "denim-product";
      event.viewTransition.finished.finally(() =>
        el.style.removeProperty("view-transition-name"),
      );
    };
    const leave = (e: Event) => {
      const event = e as TransitionEvent;
      tag(
        event,
        location.pathname.startsWith("/products/")
          ? location.href
          : event.activation?.entry?.url || null,
      );
    };
    const enter = (e: Event) => {
      const nav = (
        window as Window & {
          navigation?: { activation?: { from?: { url: string | null } } };
        }
      ).navigation;
      tag(
        e as TransitionEvent,
        location.pathname.startsWith("/products/")
          ? location.href
          : nav?.activation?.from?.url || null,
      );
    };
    window.addEventListener("pageswap", leave);
    window.addEventListener("pagereveal", enter);
    return () => {
      window.removeEventListener("pageswap", leave);
      window.removeEventListener("pagereveal", enter);
    };
  }, []);
  return null;
}
