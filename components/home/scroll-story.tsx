"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import type { BookPose } from "@/components/3d/book-model";
import { buttonClass } from "@/components/ui/button";
import { book, book3D, heroEdition } from "@/lib/book";
import { formatPrice } from "@/lib/utils";

const BookStage = dynamic(() => import("@/components/3d/book-stage"), { ssr: false });

/**
 * The opening of the site. The book stays pinned to the centre of the screen and the scroll
 * itself opens it: turn to the spine, lift the cover, turn the pages. One continuous gesture.
 */
export function ScrollStory() {
  const root = useRef<HTMLDivElement>(null);
  // Plain objects the timeline tweens and the 3D model reads every frame.
  const [pose] = useState<BookPose>(() => ({ open: 0, turned: 0 }));
  const [drift] = useState(() => ({ current: 0 }));
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
            onToggle: (self) => setActive(self.isActive),
          },
        });

        const caption = (sel: string, at: number, hold = 1.6) =>
          tl
            .fromTo(sel, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }, at)
            .to(sel, { opacity: 0, y: -36, duration: 0.7, ease: "power2.in" }, at + hold);

        tl.to("[data-hint]", { opacity: 0, duration: 0.4 }, 0.1)
          .to("[data-title]", { yPercent: -35, opacity: 0.0, duration: 1.6 }, 0.5)
          .to(drift, { current: 1, duration: 2 }, 0.8);
        caption("[data-cap='spine']", 1.4);

        tl.to(drift, { current: 0, duration: 1.2 }, 3.4).to(pose, { open: 1, duration: 1.6 }, 3.6);
        caption("[data-cap='open']", 3.6, 1.2);

        tl.to(pose, { turned: 2, duration: 3 }, 5.6);
        caption("[data-cap='read']", 5.7, 2.2);

        tl.fromTo("[data-cap='buy']", { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }, 8.9).to({}, { duration: 1.2 });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative h-[560vh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* The title sits behind the book, so the book walks in front of it. */}
        <h1
          data-title
          style={{ fontVariationSettings: "'opsz' 24" }}
          className="pointer-events-none absolute inset-0 z-0 flex select-none flex-col items-center justify-center text-center font-display font-medium italic leading-[0.82] tracking-[-0.03em] text-ivory"
        >
          <span className="sr-only">
            {book.title} by {book.authorName}
          </span>
          {book.cover.titleLines.map((line) => (
            <span key={line} aria-hidden className="block text-[clamp(3.6rem,14.5vw,14rem)]">
              {line}
            </span>
          ))}
        </h1>

        <div className={`absolute inset-0 z-10 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`} aria-hidden>
          <BookStage
            book={book3D}
            pose={pose}
            active={active}
            reducedMotion={false}
            drift={drift}
            interactive={false}
            onReady={() => setReady(true)}
            distance={7.6}
          />
        </div>

        <p data-hint className="absolute bottom-8 left-1/2 z-20 -translate-x-1/2 text-sm text-ivory-dim">
          {book.authorName}. Scroll to open the book.
        </p>

        <div data-cap="spine" className="absolute bottom-[16vh] left-[6vw] z-20 max-w-[16rem] opacity-0 md:bottom-1/3">
          <p className="font-display text-3xl leading-tight">{heroEdition.blurb}</p>
        </div>
        <div data-cap="open" className="absolute bottom-[7vh] inset-x-0 z-20 text-center opacity-0">
          <p className="font-display text-3xl leading-tight">Open it.</p>
        </div>
        <div data-cap="read" className="absolute bottom-[7vh] inset-x-0 z-20 text-center opacity-0">
          <p className="font-display text-3xl leading-tight">The first lines, on the real page.</p>
        </div>
        <div data-cap="buy" className="absolute inset-x-0 bottom-[8vh] z-20 flex flex-col items-center gap-4 text-center opacity-0">
          <p className="font-display text-3xl">Take it home.</p>
          <Link href="/#editions" className={buttonClass("primary", "lg")}>
            Buy from {formatPrice(Math.min(...book.editions.map((e) => e.price)))}
          </Link>
        </div>
      </div>
    </div>
  );
}
