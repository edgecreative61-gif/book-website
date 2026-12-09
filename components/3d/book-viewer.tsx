"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CssBook } from "@/components/books/css-book";
import { useReducedMotion, useWebGL } from "@/hooks/use-media";
import { BookOpenIcon, ChevronIcon, RotateIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import type { BookPose } from "./book-model";
import type { Book3DData } from "./textures";

const BookStage = dynamic(() => import("./book-stage"), { ssr: false });

/** Reading steps: closed → title page → opening lines → end of preview. */
const STEPS: { pose: BookPose; label: string; next: string }[] = [
  { pose: { open: 0, turned: 0 }, label: "The book is closed.", next: "Open the book" },
  { pose: { open: 1, turned: 0 }, label: "Showing the title page.", next: "Turn the page" },
  { pose: { open: 1, turned: 1 }, label: "Showing the first page of the text.", next: "Turn the page" },
  { pose: { open: 1, turned: 2 }, label: "End of the preview.", next: "Close the book" },
];

interface BookViewerProps {
  book: Book3DData;
  variant?: "hero" | "preview";
  drift?: { current: number };
  className?: string;
  /** Lets the parent drive the steps, e.g. a hero call-to-action. */
  stepSignal?: number;
}

export function BookViewer({ book, variant = "hero", drift, className, stepSignal }: BookViewerProps) {
  const webgl = useWebGL();
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const wrapRef = useRef<HTMLDivElement>(null);

  const advance = useCallback(() => setStep((s) => (s + 1) % STEPS.length), []);
  const back = useCallback(() => setStep((s) => Math.max(0, s - 1)), []);

  // A parent button (the hero call-to-action) can ask the book to open.
  const [seenSignal, setSeenSignal] = useState(stepSignal ?? 0);
  if (stepSignal !== undefined && stepSignal !== seenSignal) {
    setSeenSignal(stepSignal);
    setStep((s) => (s === 0 ? 1 : s));
  }

  // Stop rendering when the canvas is scrolled out of view.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setStep((s) => Math.min(STEPS.length - 1, s + 1));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      back();
    }
  };

  const current = STEPS[step];
  const fallbackBook = { ...book, authorName: book.authorName };

  return (
    <div ref={wrapRef} className={cn("relative flex flex-col", className)} onKeyDown={onKeyDown}>
      <div className="relative min-h-0 flex-1">
        {/* Static CSS book: shown while WebGL loads, and as the fallback without it. */}
        <div
          className={cn(
            "pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-700",
            webgl && ready ? "opacity-0" : "opacity-100",
          )}
          style={{ perspective: "1600px" }}
          aria-hidden
        >
          <CssBook
            book={fallbackBook}
            height={variant === "hero" ? 360 : 420}
            className="drop-shadow-[0_40px_40px_rgb(0_0_0/0.55)]"
            style={{ transform: "rotateY(-28deg) rotateX(6deg)" }}
          />
        </div>

        {webgl && (
          <div className={cn("absolute inset-0 transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}>
            <BookStage
              book={book}
              pose={current.pose}
              active={visible}
              reducedMotion={reducedMotion}
              drift={drift}
              onSelect={advance}
              onReady={() => setReady(true)}
              distance={variant === "hero" ? 6.1 : 8.6}
            />
          </div>
        )}
      </div>

      {webgl !== false && (
        <div className={cn("relative z-10 flex flex-wrap items-center justify-center gap-2", variant === "hero" ? "mt-2" : "mt-6")}>
          {step > 0 && (
            <button
              type="button"
              onClick={back}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line-strong px-4 text-sm text-ivory-dim transition-colors hover:border-gilt hover:text-ivory"
            >
              <ChevronIcon size={16} className="rotate-180" />
              Back
            </button>
          )}
          <button
            type="button"
            onClick={advance}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-ivory/10 px-5 text-sm font-medium text-ivory ring-1 ring-ivory/20 backdrop-blur transition-colors hover:bg-ivory/20"
          >
            {step === 0 ? <BookOpenIcon size={17} /> : step === STEPS.length - 1 ? <RotateIcon size={16} /> : <ChevronIcon size={16} />}
            {current.next}
          </button>
        </div>
      )}
      {webgl !== false && (
        <p className="mt-2 text-center text-xs text-ivory-faint">
          Drag to turn it over. Click the book or use the arrow keys to read.
        </p>
      )}
      <p className="sr-only" aria-live="polite">
        {current.label}
      </p>
    </div>
  );
}
