import type { CoverDesign } from "@/types/catalog";

/**
 * The one book this site sells. Everything on the page reads from here.
 *
 * PLACEHOLDER: this is Alice's Adventures in Wonderland (public domain) standing in until the
 * real book's details are supplied. Replace the values below and the whole site follows:
 * title, copy, sample text, editions, prices, cover and metadata.
 */
export interface Edition {
  id: "hardcover" | "paperback";
  label: string;
  price: number;
  pages: number;
  stock: number;
  blurb: string;
}

export const book = {
  slug: "alices-adventures-in-wonderland",
  title: "Alice's Adventures in Wonderland",
  authorName: "Lewis Carroll",
  tagline: "Read the first page before you take it home.",
  summary: "A bored girl follows a hurrying rabbit and falls into a world of nonsense with its own logic.",
  description: [
    "Alice drops down a rabbit hole into a country where size is negotiable, tea never ends and the Queen wants everyone beheaded.",
    "Written for a real Alice on a river trip, it remains one of the funniest books about growing up ever published.",
  ],
  firstPublished: 1865,
  language: "English",
  isbn: undefined as string | undefined,
  cover: {
    background: "#2E2A52",
    ink: "#EEE6D3",
    accent: "#A99FD8",
    motif: "keyhole",
    titleLines: ["Alice's", "Adventures", "in Wonderland"],
  } satisfies CoverDesign,
  /** The text that appears on the pages of the 3D book and in the reading section. */
  sample: [
    "Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, 'and what is the use of a book,' thought Alice 'without pictures or conversations?'",
    "So she was considering in her own mind (as well as she could, for the hot day made her feel very sleepy and stupid), whether the pleasure of making a daisy-chain would be worth the trouble of getting up and picking the daisies, when suddenly a White Rabbit with pink eyes ran close by her.",
  ],
  editions: [
    { id: "hardcover", label: "Hardcover", price: 22, pages: 208, stock: 40, blurb: "Cloth-bound with a sewn spine, made to be kept." },
    { id: "paperback", label: "Paperback", price: 14, pages: 208, stock: 60, blurb: "The same text, light enough for a coat pocket." },
  ] satisfies Edition[],
  author: {
    name: "Lewis Carroll",
    years: "1832 to 1898",
    bio: "The pen name of Charles Lutwidge Dodgson, a mathematics lecturer at Christ Church, Oxford.",
  },
} as const;

export const heroEdition = book.editions[0];

export const book3D = {
  slug: book.slug,
  title: book.title,
  authorName: book.authorName,
  cover: book.cover,
  pages: heroEdition.pages,
  format: heroEdition.id,
  firstPublished: book.firstPublished,
  summary: book.summary,
  openingLines: [...book.sample],
};

export const coverBook = { slug: book.slug, title: book.title, cover: book.cover, authorName: book.authorName };
