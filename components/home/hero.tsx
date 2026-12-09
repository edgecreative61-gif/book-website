"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { BookViewer } from "@/components/3d/book-viewer";
import { buttonClass } from "@/components/ui/button";
import { BookOpenIcon } from "@/components/ui/icons";
import { book, book3D, heroEdition } from "@/lib/book";
import { formatPrice } from "@/lib/utils";

const headline = ["Read the first page", "before you take", "it home."];

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const drift = useRef(0);
  const [openSignal, setOpenSignal] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // One orchestrated entrance: the lines rise out of their masks, then the book arrives.
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from("[data-hero-line] > span", { yPercent: 110, duration: 1.3, stagger: 0.09 })
          .from("[data-hero-fade]", { opacity: 0, y: 18, duration: 1, stagger: 0.08 }, "-=0.9")
          .from("[data-hero-book]", { opacity: 0, scale: 0.92, y: 40, duration: 1.6 }, 0.15);

        // Scrolling on turns the book away and lifts it.
        ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
          onUpdate: (self) => {
            drift.current = self.progress;
          },
        });
        gsap.to("[data-hero-book]", {
          yPercent: -12,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="hero-title" className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute right-[-10%] top-[-10%] h-[85vh] w-[70vw] rounded-full opacity-70 blur-3xl"
        style={{ background: "radial-gradient(closest-side, rgb(201 169 106 / 0.22), rgb(169 159 216 / 0.08) 55%, transparent)" }}
      />
      <div className="container-page relative grid min-h-[calc(100svh-4.5rem)] items-center gap-8 pb-16 pt-6 lg:grid-cols-[1.05fr_1fr] lg:gap-4 lg:pb-10">
        <div className="relative z-10 max-w-2xl">
          <h1 id="hero-title" className="text-hero font-display font-medium text-ivory">
            <span className="sr-only">{book.title} by {book.authorName}. </span>
            {headline.map((line) => (
              <span key={line} data-hero-line aria-hidden className="block overflow-hidden pb-[0.08em]">
                <span className="block">{line}</span>
              </span>
            ))}
          </h1>
          <p data-hero-fade className="mt-8 max-w-[34rem] text-lg leading-relaxed text-ivory-dim">
            {book.title} by {book.authorName}. Turn the book over in your hands, open it, and read the first lines before it goes in your
            basket.
          </p>
          <div data-hero-fade className="mt-10 flex flex-wrap items-center gap-3">
            <button type="button" className={buttonClass("primary", "lg")} onClick={() => setOpenSignal((n) => n + 1)}>
              <BookOpenIcon size={18} />
              Open this book
            </button>
            <Link href="/#editions" className={buttonClass("outline", "lg")}>
              Buy from {formatPrice(Math.min(...book.editions.map((e) => e.price)))}
            </Link>
          </div>
          <p data-hero-fade className="mt-12 border-t border-line pt-5 text-sm text-ivory-faint">
            {heroEdition.label} shown. Drag the book to turn it.
          </p>
        </div>

        <div data-hero-book className="relative h-[min(72vh,44rem)] min-h-[26rem]">
          <BookViewer book={book3D} variant="hero" drift={drift} stepSignal={openSignal} className="h-full" />
        </div>
      </div>
    </section>
  );
}
