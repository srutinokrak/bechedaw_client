import Link from "next/link"
import {
  ArrowRightIcon,
  LaptopIcon,
  MapPinIcon,
  PackageCheckIcon,
  SearchIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
  SparklesIcon,
  StarIcon,
} from "lucide-react"

const trendingSearches = ["iPhone", "Furniture", "Motorbike", "Laptop"]

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-white px-4 py-16 text-slate-950 sm:px-6 sm:py-20 lg:min-h-[680px] lg:py-24 dark:bg-[#05030b] dark:text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,70,239,0.12),transparent_68%)] dark:bg-[radial-gradient(circle,rgba(217,70,239,0.2),transparent_68%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute right-[-120px] bottom-[-180px] size-[420px] rounded-full border-[70px] border-fuchsia-500/5 dark:border-fuchsia-500/10"
      />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[1.02fr_0.98fr]">
        <div className="mx-auto max-w-2xl text-center lg:mx-0 lg:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-fuchsia-200 bg-fuchsia-50 px-3 py-1.5 text-xs font-semibold text-fuchsia-700 shadow-sm dark:border-fuchsia-400/30 dark:bg-white/5 dark:text-fuchsia-300">
            <SparklesIcon className="size-3.5" aria-hidden />
            Trusted community marketplace
          </p>

          <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.75rem] dark:text-white">
            Find great things,
            <span className="block bg-gradient-to-r from-fuchsia-400 to-violet-500 bg-clip-text font-serif text-transparent italic">
              give them a new story.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg lg:mx-0 dark:text-slate-300">
            Buy and sell quality pre-owned products with a safer, simpler
            community marketplace.
          </p>

          <form
            action="/listings"
            className="mx-auto mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_18px_50px_rgba(76,29,149,0.1)] sm:flex-row lg:mx-0 dark:border-white/10 dark:bg-[#120d19] dark:shadow-[0_18px_50px_rgba(217,70,239,0.12)]"
          >
            <div className="flex min-h-11 flex-1 items-center gap-2 px-3">
              <SearchIcon className="size-4 shrink-0 text-fuchsia-400" aria-hidden />
              <input
                type="search"
                name="q"
                aria-label="Search products"
                placeholder="What are you looking for?"
                className="w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
              />
            </div>
            <button
              type="submit"
              aria-label="Search marketplace"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-violet-600 px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-400"
            >
              <SearchIcon className="size-4" aria-hidden />
              Search
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
            <span className="mr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              Popular:
            </span>
            {trendingSearches.map((item) => (
              <Link
                key={item}
                href={`/listings?q=${encodeURIComponent(item.toLowerCase())}`}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-fuchsia-300 hover:bg-fuchsia-50 hover:text-fuchsia-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-fuchsia-400/50 dark:hover:bg-fuchsia-400/10 dark:hover:text-fuchsia-200"
              >
                {item}
              </Link>
            ))}
          </div>

          <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link
              href="/sign-up"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-violet-600 px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 sm:w-auto"
            >
              Start Selling
              <ArrowRightIcon className="size-4" aria-hidden />
            </Link>
            <Link
              href="/listings"
              className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:border-fuchsia-300 hover:text-fuchsia-700 sm:w-auto dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:border-fuchsia-400/50 dark:hover:text-fuchsia-200"
            >
              Explore Listings
            </Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
          <div className="absolute -left-5 top-16 z-10 hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_16px_40px_rgba(76,29,149,0.12)] sm:flex sm:items-center sm:gap-3 dark:border-white/10 dark:bg-[#171020] dark:shadow-[0_16px_40px_rgba(217,70,239,0.12)]">
            <span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheckIcon className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-semibold text-slate-950 dark:text-white">Verified sellers</p>
              <p className="mt-0.5 text-[11px] text-slate-500">Shop with confidence</p>
            </div>
          </div>

          <div className="relative ml-auto w-[94%] rounded-[2rem] border border-fuchsia-200 bg-gradient-to-br from-fuchsia-100 via-white to-violet-100 p-4 shadow-[0_30px_80px_rgba(76,29,149,0.14)] sm:p-5 dark:border-fuchsia-400/30 dark:bg-gradient-to-br dark:from-[#250d2b] dark:via-[#46174e] dark:to-[#842b83] dark:shadow-[0_30px_80px_rgba(217,70,239,0.2)]">
            <div className="rounded-[1.35rem] border border-slate-200 bg-white/95 p-4 sm:p-5 dark:border-white/10 dark:bg-[#100b17]/90">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fuchsia-700 dark:text-fuchsia-300">
                    Fresh finds
                  </p>
                  <p className="mt-1 text-lg font-bold text-slate-950 dark:text-white">
                    Popular near you
                  </p>
                </div>
                <span className="rounded-full bg-fuchsia-50 px-3 py-1 text-xs font-semibold text-fuchsia-700 dark:bg-fuchsia-400/10 dark:text-fuchsia-200">
                  Dhaka
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <article className="rounded-2xl border border-slate-100 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/5">
                  <div className="flex h-28 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-100 to-violet-100 text-fuchsia-700 dark:from-fuchsia-500/20 dark:to-violet-500/20 dark:text-fuchsia-300">
                    <SmartphoneIcon className="size-12" strokeWidth={1.5} aria-hidden />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-950 dark:text-white">
                    iPhone 13
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Excellent condition</p>
                  <div className="mt-3 flex items-end justify-between">
                    <p className="font-bold text-fuchsia-700 dark:text-fuchsia-300">৳48,500</p>
                    <span className="flex items-center gap-1 text-xs text-amber-500">
                      <StarIcon className="size-3 fill-current" aria-hidden />
                      4.9
                    </span>
                  </div>
                </article>

                <article className="translate-y-5 rounded-2xl border border-slate-100 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/5">
                  <div className="flex h-28 items-center justify-center rounded-xl bg-gradient-to-br from-slate-100 to-violet-100 text-fuchsia-700 dark:from-slate-500/20 dark:to-violet-500/20 dark:text-fuchsia-300">
                    <LaptopIcon className="size-12" strokeWidth={1.5} aria-hidden />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-950 dark:text-white">
                    MacBook Air
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Used · 1 year old</p>
                  <div className="mt-3 flex items-end justify-between">
                    <p className="font-bold text-fuchsia-700 dark:text-fuchsia-300">৳72,000</p>
                    <span className="flex items-center gap-1 text-xs text-amber-500">
                      <StarIcon className="size-3 fill-current" aria-hidden />
                      4.8
                    </span>
                  </div>
                </article>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-5 right-0 z-10 hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_16px_40px_rgba(76,29,149,0.12)] sm:flex sm:items-center sm:gap-3 dark:border-white/10 dark:bg-[#171020] dark:shadow-[0_16px_40px_rgba(217,70,239,0.12)]">
            <span className="grid size-10 place-items-center rounded-xl bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-400/10 dark:text-fuchsia-300">
              <PackageCheckIcon className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-semibold text-slate-950 dark:text-white">Secure pickup</p>
              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                <MapPinIcon className="size-3" aria-hidden />
                Across your community
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
