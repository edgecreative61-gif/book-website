import type { CSSProperties } from "react";
import { BookCover, type CoverBook } from "@/components/books/book-cover";
import { cn } from "@/lib/utils";

interface CssBookProps {
  book: CoverBook & { pages: number };
  /** Cover height in px; width follows the 2:3 board ratio. */
  height?: number;
  className?: string;
  style?: CSSProperties;
}

export const spineDepth = (pages: number, height: number) => Math.round((height / 300) * (20 + Math.min(pages, 700) / 18));

/**
 * A real three-dimensional book made of six CSS faces: cover, back, spine,
 * page edges, head and tail. Orientation is controlled by the parent via transform.
 */
export function CssBook({ book, height = 300, className, style }: CssBookProps) {
  const w = Math.round(height * (2 / 3));
  const d = spineDepth(book.pages, height);
  const vars = { "--bw": `${w}px`, "--bh": `${height}px`, "--bd": `${d}px`, ...style } as CSSProperties;

  return (
    <div className={cn("book3d", className)} style={vars}>
      <div className="book3d-face book3d-front">
        <BookCover book={book} />
      </div>
      <div className="book3d-face book3d-back" style={{ background: book.cover.background }} />
      <div className="book3d-face book3d-spine" style={{ background: book.cover.background, color: book.cover.ink }}>
        <span className="book3d-band" style={{ background: book.cover.accent }} />
        <span className="book3d-spine-title" style={{ fontSize: Math.max(10, Math.min(15, d * 0.42)) }}>
          {book.title}
        </span>
        <span className="book3d-spine-author" style={{ color: book.cover.accent }}>
          {book.authorName.split(" ").at(-1)}
        </span>
        <span className="book3d-band" style={{ background: book.cover.accent }} />
      </div>
      <div className="book3d-face book3d-edge" />
      <div className="book3d-face book3d-head" />
      <div className="book3d-face book3d-tail" />
    </div>
  );
}
