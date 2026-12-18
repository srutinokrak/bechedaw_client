import Link from "next/link"
import {
  GlobeIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  ShoppingBagIcon,
} from "lucide-react"

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
]

const supportLinks = [
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/help", label: "Help Center" },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-950 dark:border-fuchsia-400/20 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_0.65fr_0.65fr_1fr]">
          <div>
            <Link
              href="/"
              aria-label="Bechedaw.com home"
              className="inline-flex items-center gap-2"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-violet-600 text-white">
                <ShoppingBagIcon className="size-5" aria-hidden />
              </span>
              <span className="text-xl font-bold tracking-tight">
                Bechedaw<span className="bg-gradient-to-r from-fuchsia-400 to-violet-400 bg-clip-text text-transparent">.com</span>
              </span>
            </Link>
            <p             className="mt-5 max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-400">
              A trusted community marketplace for buying and selling quality
              pre-owned products.
            </p>

            <form
              action="/newsletter"
              className="mt-6 flex max-w-sm gap-2"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                name="email"
                placeholder="Email for marketplace updates"
                className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-fuchsia-400 focus:ring-2 focus:ring-fuchsia-400/20 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500"
              />
              <button
                type="submit"
                className="h-11 rounded-xl bg-gradient-to-r from-fuchsia-500 to-violet-600 px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                Join
              </button>
            </form>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-950 dark:text-white">Marketplace</h2>
            <ul className="mt-4 space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 transition-colors hover:text-fuchsia-700 dark:text-slate-400 dark:hover:text-fuchsia-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-950 dark:text-white">Support</h2>
            <ul className="mt-4 space-y-3">
              {supportLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 transition-colors hover:text-fuchsia-700 dark:text-slate-400 dark:hover:text-fuchsia-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-950 dark:text-white">Contact</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2">
                <MapPinIcon className="mt-0.5 size-4 shrink-0 text-fuchsia-700 dark:text-fuchsia-400" aria-hidden />
                Dhaka, Bangladesh
              </li>
              <li className="flex items-center gap-2">
                <PhoneIcon className="size-4 shrink-0 text-fuchsia-700 dark:text-fuchsia-400" aria-hidden />
                +880 1234-567890
              </li>
              <li className="flex items-center gap-2">
                <MailIcon className="size-4 shrink-0 text-fuchsia-700 dark:text-fuchsia-400" aria-hidden />
                hello@bechedaw.com
              </li>
            </ul>

            <div className="mt-5 flex items-center gap-2">
              <Link
                href="https://facebook.com"
                aria-label="Facebook"
                className="grid size-9 place-items-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-fuchsia-300 hover:bg-fuchsia-50 hover:text-fuchsia-700 dark:border-white/10 dark:text-slate-400 dark:hover:border-fuchsia-400/40 dark:hover:bg-fuchsia-400/10 dark:hover:text-fuchsia-300"
              >
                <GlobeIcon className="size-4" aria-hidden />
              </Link>
              <Link
                href="https://instagram.com"
                aria-label="Instagram"
                className="grid size-9 place-items-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-fuchsia-300 hover:bg-fuchsia-50 hover:text-fuchsia-700 dark:border-white/10 dark:text-slate-400 dark:hover:border-fuchsia-400/40 dark:hover:bg-fuchsia-400/10 dark:hover:text-fuchsia-300"
              >
                <GlobeIcon className="size-4" aria-hidden />
              </Link>
              <Link
                href="https://x.com"
                aria-label="X"
                className="grid size-9 place-items-center rounded-lg border border-slate-200 text-sm font-bold text-slate-600 transition-colors hover:border-fuchsia-300 hover:bg-fuchsia-50 hover:text-fuchsia-700 dark:border-white/10 dark:text-slate-400 dark:hover:border-fuchsia-400/40 dark:hover:bg-fuchsia-400/10 dark:hover:text-fuchsia-300"
              >
                X
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
          <p>© {new Date().getFullYear()} Bechedaw.com. All rights reserved.</p>
          <p>Buy smarter. Sell easier. Share more.</p>
        </div>
      </div>
    </footer>
  )
}
