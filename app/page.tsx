import { Intro } from "@/components/home/intro";
import { AboutSection, AuthorSection, EditionsSection, ReadSection } from "@/components/home/sections";
import { JsonLd } from "@/components/seo/json-ld";
import { book } from "@/lib/book";
import { absoluteUrl } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Book",
          name: book.title,
          author: { "@type": "Person", name: book.authorName },
          description: book.summary,
          inLanguage: "en",
          datePublished: String(book.firstPublished),
          url: absoluteUrl("/"),
          workExample: book.editions.map((e) => ({
            "@type": "Book",
            bookFormat: e.id === "hardcover" ? "https://schema.org/Hardcover" : "https://schema.org/Paperback",
            numberOfPages: e.pages,
            offers: {
              "@type": "Offer",
              price: e.price.toFixed(2),
              priceCurrency: "USD",
              availability: e.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
              url: absoluteUrl("/#editions"),
            },
          })),
        }}
      />
      <Intro />
      <AboutSection />
      <ReadSection />
      <EditionsSection />
      <AuthorSection />
    </>
  );
}
