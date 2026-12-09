import Link from "next/link";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";
import { book } from "@/lib/book";

export function SiteFooter() {
  return (
    <footer className="relative border-t border-line bg-midnight">
      <div className="container-page flex flex-col gap-10 py-14 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <Link href="/" className="flex items-center gap-2.5 text-ivory">
            <span className="font-display text-2xl">Storyloom</span>
          </Link>
          <p className="mt-5 text-ivory-dim">
            {book.title} by {book.authorName}. Free delivery on orders over ${FREE_SHIPPING_THRESHOLD}.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="space-y-2 text-sm">
            {[
              ["/#about", "The book"],
              ["/#read", "Read a sample"],
              ["/#editions", "Buy a copy"],
              ["/#author", "The author"],
              ["/cart", "Your basket"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="text-ivory-dim transition-colors hover:text-ivory">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="container-page py-6 text-xs text-ivory-faint">© {new Date().getFullYear()} Storyloom.</div>
      </div>
    </footer>
  );
}
