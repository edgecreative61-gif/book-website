export const siteConfig = {
  name: "Storyloom",
  description:
    "Storyloom is an online bookshop of finely made editions of the classics. Open any book in 3D, read its first page, and order it to your door.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  locale: "en_US",
  currency: "USD",
} as const;

export const absoluteUrl = (path = "/") => `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
