"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BagIcon, CloseIcon, MenuIcon } from "@/components/ui/icons";
import { cartCount, useCart } from "@/stores/cart";
import { useHydrated } from "@/stores/hydrate";
import { cn } from "@/lib/utils";
import { book } from "@/lib/book";

const links = [
  { href: "/#about", label: "The book" },
  { href: "/#read", label: "Read" },
  { href: "/#editions", label: "Buy" },
  { href: "/#author", label: "Author" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const count = useCart((s) => cartCount(s.lines));
  const openCart = useCart((s) => s.open);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Slides away while reading down the page, returns as soon as you scroll back up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setHidden(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  return (
    // The blend mode flips the type to dark on cream sections and light on indigo ones.
    <header className={cn("fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-book", hidden && !menuOpen && "-translate-y-full", menuOpen ? "bg-midnight text-ivory" : "text-white mix-blend-difference")}>
      <div className="container-page flex h-[4.5rem] items-center gap-6">
        <Link href="/" className="font-display text-xl tracking-[-0.01em]" aria-label={`${book.title}, home`}>
          Storyloom
        </Link>

        <nav aria-label="Main" className="ml-auto hidden items-center gap-8 text-sm md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="underline-offset-[6px] hover:underline">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 md:ml-4">
          <button
            type="button"
            onClick={openCart}
            className="relative grid h-10 w-10 place-items-center"
            aria-label={`Basket${hydrated ? `, ${count} ${count === 1 ? "book" : "books"}` : ""}`}
          >
            <BagIcon />
            {hydrated && count > 0 && (
              <span className="absolute -right-0.5 top-0.5 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-white px-1 text-[0.68rem] font-semibold text-black">
                {count}
              </span>
            )}
          </button>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      <div id="mobile-menu" hidden={!menuOpen} className="h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-line md:hidden">
        <nav aria-label="Mobile" className="container-page py-8">
          <ul className="space-y-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="block py-2 font-display text-5xl" onClick={() => setMenuOpen(false)}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
