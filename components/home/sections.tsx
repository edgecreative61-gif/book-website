import { AddToCartButton } from "@/components/cart/cart-buttons";
import { book } from "@/lib/book";
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING } from "@/lib/pricing";
import { formatPrice, formatYear } from "@/lib/utils";

/** Cream paper: the book on the page. */
export function AboutSection() {
  const facts: [string, string][] = [
    ["First published", formatYear(book.firstPublished)],
    ["Language", book.language],
    ["Pages", String(book.editions[0].pages)],
    ["Formats", book.editions.map((e) => e.label).join(", ")],
  ];
  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-0 bg-paper text-paper-ink">
      <div className="container-page py-28 md:py-40">
        <h2 id="about-title" className="sr-only">
          About the book
        </h2>
        <p className="max-w-[20ch] font-display text-[clamp(2.4rem,6.4vw,6.2rem)] leading-[0.98] tracking-[-0.02em] md:max-w-[22ch]">
          {book.description[0]}
        </p>
        <div className="mt-16 grid gap-12 md:mt-24 md:grid-cols-[1fr_1.4fr] md:gap-24">
          <p className="max-w-md text-lg leading-relaxed text-paper-ink/75">{book.description[1]}</p>
          <dl className="grid grid-cols-2 gap-x-8 border-t border-paper-ink/25 lg:grid-cols-4">
            {facts.map(([k, v]) => (
              <div key={k} className="border-b border-paper-ink/25 py-5 lg:border-b-0">
                <dt className="text-sm text-paper-ink/60">{k}</dt>
                <dd className="mt-1 font-display text-2xl">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/** The sample set like an actual page: running head, drop cap, folio. */
export function ReadSection() {
  return (
    <section id="read" aria-labelledby="read-title" className="bg-midnight">
      <div className="container-page py-28 md:py-40">
        <h2 id="read-title" className="sr-only">
          Read the opening
        </h2>
        <article className="mx-auto max-w-[36rem]">
          <p className="mb-14 text-center font-display text-lg italic text-ivory-dim">Chapter I. Down the Rabbit-Hole</p>
          <div className="prose-book text-ivory">
            {book.sample.map((p, i) => (
              <p
                key={i}
                className={
                  i === 0
                    ? "mb-6 first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-[5.4rem] first-letter:leading-[0.78] first-letter:text-gilt"
                    : "mb-6 indent-8"
                }
              >
                {p}
              </p>
            ))}
          </div>
          <p className="mt-16 text-center font-display text-sm tabular-nums text-ivory-faint">1</p>
          <p className="mt-10 border-t border-line pt-6 text-center text-sm text-ivory-dim">The rest is in the book.</p>
        </article>
      </div>
    </section>
  );
}

/** Two ruled rows instead of cards. */
export function EditionsSection() {
  return (
    <section id="editions" aria-labelledby="editions-title" className="bg-paper text-paper-ink">
      <div className="container-page py-28 md:py-40">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="editions-title" className="text-[clamp(2.6rem,6vw,5.5rem)] leading-none tracking-[-0.02em]">
            Take it home
          </h2>
          <p className="max-w-xs text-paper-ink/70">
            Delivery is {formatPrice(STANDARD_SHIPPING)}, and free on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}.
          </p>
        </div>
        <ul className="mt-16 border-t border-paper-ink/30">
          {book.editions.map((e) => (
            <li
              key={e.id}
              className="grid items-center gap-x-10 gap-y-4 border-b border-paper-ink/30 py-9 md:grid-cols-[1fr_1.3fr_auto_auto]"
            >
              <h3 className="font-display text-5xl leading-none md:text-6xl">{e.label}</h3>
              <p className="max-w-sm text-paper-ink/70">
                {e.blurb} <span className="whitespace-nowrap">{e.pages} pages.</span>
              </p>
              <p className="font-display text-4xl tabular-nums">{formatPrice(e.price)}</p>
              <AddToCartButton edition={e} size="lg" variant="ink" className="justify-self-start" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function AuthorSection() {
  const { author } = book;
  return (
    <section id="author" aria-labelledby="author-title" className="bg-midnight">
      <div className="container-page py-28 md:py-40">
        <p className="text-sm text-ivory-faint">{author.years}</p>
        <h2 id="author-title" className="mt-3 text-[clamp(3rem,10vw,10rem)] italic leading-[0.9] tracking-[-0.03em]">
          {author.name}
        </h2>
        <p className="mt-10 max-w-lg text-lg leading-relaxed text-ivory-dim">{author.bio}</p>
      </div>
    </section>
  );
}
