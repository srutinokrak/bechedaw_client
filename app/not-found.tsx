import Link from "next/link"
import type { Metadata } from "next"
import { ArrowRight, Home, Search, ShoppingBag } from "lucide-react"

export const metadata: Metadata = {
  title: "Page Not Found | Bechedaw.com",
  description: "We couldn't find that page. Explore Bechedaw listings or return home.",
}

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-[calc(100vh-18rem)] items-center justify-center overflow-hidden bg-[#faf8ff] px-4 py-12 sm:px-6 lg:px-8 dark:bg-[#090710]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 size-[28rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.12),transparent_68%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-0 size-80 rounded-full border-[48px] border-fuchsia-500/5 dark:border-fuchsia-400/10"
      />

      <section
        aria-labelledby="not-found-heading"
        className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-violet-100 bg-white shadow-[0_32px_100px_rgba(70,34,120,0.12)] dark:border-white/10 dark:bg-[#100c16] md:grid-cols-[0.85fr_1.15fr]"
      >
        <div className="relative flex min-h-56 items-center justify-center overflow-hidden bg-gradient-to-br from-[#4c208f] via-[#6827b6] to-[#902bbd] px-8 py-10 text-white sm:min-h-72 md:min-h-[430px]">
          <div
            aria-hidden="true"
            className="absolute -right-12 -top-16 size-56 rounded-full border border-white/15"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-20 -left-12 size-56 rounded-full border-[30px] border-white/5"
          />
          <div className="relative text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-2xl border border-white/20 bg-white/10 shadow-lg backdrop-blur">
              <ShoppingBag className="size-8" aria-hidden="true" />
            </span>
            <p className="mt-5 bg-gradient-to-r from-white to-fuchsia-200 bg-clip-text text-7xl leading-none font-bold tracking-tight text-transparent sm:text-8xl">
              404
            </p>
            <p className="mt-3 text-sm font-medium tracking-wide text-white/75">
              THIS PAGE ISN’T ON THE SHELF
            </p>
          </div>
        </div>

        <div className="flex items-center px-6 py-10 sm:px-10 sm:py-12 lg:px-14">
          <div className="mx-auto w-full max-w-md">
            <p className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-200">
              <Search className="size-3.5" aria-hidden="true" />
              Page not found
            </p>
            <h1
              id="not-found-heading"
              className="mt-5 text-3xl leading-tight font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white"
            >
              Hmm, this page seems to have moved.
            </h1>
            <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base dark:text-slate-400">
              The link may be incorrect, or the page may no longer be here.
              Let’s get you back to finding something good.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-violet-600 px-5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(124,58,237,0.2)] transition hover:from-fuchsia-700 hover:to-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
              >
                <Home className="size-4" aria-hidden="true" />
                Back to Home
              </Link>
              <Link
                href="/listings"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:border-violet-400/40 dark:hover:bg-violet-400/10 dark:hover:text-violet-200"
              >
                Browse Listings
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <p className="mt-7 border-t border-slate-100 pt-5 text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
              Looking for a specific item?{" "}
              <Link
                href="/listings"
                className="font-semibold text-violet-700 underline decoration-violet-300 underline-offset-4 hover:text-fuchsia-700 dark:text-violet-300 dark:hover:text-fuchsia-300"
              >
                Search the marketplace
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
