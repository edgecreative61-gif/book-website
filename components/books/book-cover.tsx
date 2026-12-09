import type { CoverDesign } from "@/types/catalog";
import { COVER_H, COVER_W, coverFrameMarkup, coverMotifMarkup, coverSheenMarkup, titleLayout } from "@/lib/covers/art";
import { cn } from "@/lib/utils";

export interface CoverBook {
  slug: string;
  title: string;
  cover: CoverDesign;
  authorName: string;
}

interface BookCoverProps {
  book: CoverBook;
  className?: string;
  /** Decorative when the title is already given in adjacent text. */
  decorative?: boolean;
}

/**
 * A typeset Storyloom cover, drawn as inline SVG so the title is set in the site's
 * display face and stays sharp at any size.
 */
export function BookCover({ book, className, decorative = true }: BookCoverProps) {
  const { cover } = book;
  const uid = `cv-${book.slug}`;
  const layout = titleLayout(cover.titleLines);
  const art = coverFrameMarkup(cover, uid) + coverMotifMarkup(cover, book.slug, uid);

  return (
    <svg
      viewBox={`0 0 ${COVER_W} ${COVER_H}`}
      className={cn("block aspect-[2/3] h-auto w-full", className)}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : `Cover of ${book.title} by ${book.authorName}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <g dangerouslySetInnerHTML={{ __html: art }} />
      <g fill={cover.ink} textAnchor="middle" style={{ fontFamily: "var(--font-display)" }}>
        {cover.titleLines.map((line, i) => (
          <text key={i} x={COVER_W / 2} y={layout.top + i * layout.lineHeight} fontSize={layout.size} fontWeight={500} letterSpacing="-0.01em">
            {line}
          </text>
        ))}
        <text x={COVER_W / 2} y={layout.authorY} fontSize={17} fontStyle="italic" fill={cover.accent}>
          {book.authorName}
        </text>
      </g>
      <g dangerouslySetInnerHTML={{ __html: coverSheenMarkup(uid) }} />
    </svg>
  );
}

export const toCoverBook = (b: { slug: string; title: string; cover: CoverDesign; author: { name: string } }): CoverBook => ({
  slug: b.slug,
  title: b.title,
  cover: b.cover,
  authorName: b.author.name,
});
