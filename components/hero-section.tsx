"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { motion, MotionConfig } from "motion/react"
import {
  ArrowRightIcon,
  PackageCheckIcon,
  SearchIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
  SparklesIcon,
  StarIcon,
  TagsIcon,
} from "lucide-react"
import {
  getCategories,
  getListings,
  type Category,
  type Listing,
} from "@/lib/marketplace-api"

export function HeroSection() {
  const [categories, setCategories] = useState<Category[]>([])
  const [featuredListings, setFeaturedListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    async function fetchData() {
      try {
        const [categoryData, listingData] = await Promise.all([
          getCategories(),
          getListings(
            new URLSearchParams({
              limit: "6",
              featured: "true",
              sortBy: "createdAt",
              sortOrder: "desc",
            }),
          ),
        ])
        if (active) {
          setCategories(categoryData)
          setFeaturedListings(listingData.listings)
          setError(null)
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load marketplace listings.",
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void fetchData()

    return () => {
      active = false
    }
  }, [])

  function formatPrice(price: number): string {
    return `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(price)}`
  }

  return (
    <>
    <section className="relative overflow-hidden bg-white px-4 py-16 text-slate-950 sm:px-6 sm:py-20 lg:min-h-[680px] lg:py-24 dark:bg-[#05030b] dark:text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,70,239,0.12),transparent_68%)] dark:bg-[radial-gradient(circle,rgba(217,70,239,0.2),transparent_68%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute right-[-120px] bottom-[-180px] size-[420px] rounded-full border-[70px] border-fuchsia-500/5 dark:border-fuchsia-500/10"
      />

      <div className="relative mx-auto flex w-full max-w-7xl items-center">
        <div className="mx-auto max-w-4xl text-center">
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
            className="mx-auto mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_18px_50px_rgba(76,29,149,0.1)] sm:flex-row dark:border-white/10 dark:bg-[#120d19] dark:shadow-[0_18px_50px_rgba(217,70,239,0.12)]"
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

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="mr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              Popular:
            </span>
            {categories.map((category) => (
              <Link
                key={category._id}
                href={`/listings?categoryId=${encodeURIComponent(category._id)}`}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-fuchsia-300 hover:bg-fuchsia-50 hover:text-fuchsia-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-fuchsia-400/50 dark:hover:bg-fuchsia-50 dark:hover:text-fuchsia-200"
              >
                {category.name}
              </Link>
            ))}
          </div>

          <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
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

      </div>
    </section>

    <div className="bg-[#faf8ff] px-4 py-12 text-slate-950 sm:px-6 lg:px-8 dark:bg-[#090710] dark:text-white">
      <div className="mx-auto w-full max-w-7xl space-y-12">
        <div className="relative mx-auto w-full">
          <div className="absolute -left-5 top-16 z-10 hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_16px_40px_rgba(76,29,149,0.12)] sm:flex sm:items-center sm:gap-3 dark:border-white/10 dark:bg-[#171020] dark:shadow-[0_16px_40px_rgba(217,70,239,0.12)]">
            <span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheckIcon className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-semibold text-slate-950 dark:text-white">Verified sellers</p>
              <p className="mt-0.5 text-[11px] text-slate-500">Shop with confidence</p>
            </div>
          </div>

          <section aria-labelledby="fresh-finds-heading" className="relative mx-auto w-full rounded-[2rem] border border-fuchsia-200 bg-gradient-to-br from-fuchsia-100 via-white to-violet-100 p-4 shadow-[0_30px_80px_rgba(76,29,149,0.14)] sm:p-5 dark:border-fuchsia-400/30 dark:bg-gradient-to-br dark:from-[#250d2b] dark:via-[#46174e] dark:to-[#842b83] dark:shadow-[0_30px_80px_rgba(217,70,239,0.2)]">
            <div className="rounded-[1.35rem] border border-slate-200 bg-white/95 p-4 sm:p-5 dark:border-white/10 dark:bg-gradient-to-br dark:from-[#100b17]/90 dark:via-[#46174e] dark:to-[#842b83] dark:shadow-[0_30px_80px_rgba(217,70,239,0.2)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fuchsia-700 dark:text-fuchsia-300">
                    Fresh finds
                  </p>
                  <h2 id="fresh-finds-heading" className="mt-1 text-lg font-bold text-slate-950 dark:text-white">
                    Popular near you
                  </h2>
                </div>
                <span className="rounded-full bg-fuchsia-50 px-3 py-1 text-xs font-semibold text-fuchsia-700 dark:bg-fuchsia-400/10 dark:text-fuchsia-200">
                  Featured
                </span>
              </div>

              {loading ? (
                <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-white/5 animate-pulse">
                  {Array.from({ length: 3 }, (_, i) => (
                    <div key={i} className="h-24 rounded-xl bg-slate-100 dark:bg-white/5 animate-pulse" />
                  ))}
                </div>
              ) : error ? (
                <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center dark:border-white/15 dark:bg-white/5">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                    Error loading listings
                  </p>
                  <p className="text-slate-400 dark:text-slate-500">
                    Please try again later.
                  </p>
                </div>
              ) : featuredListings.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center dark:border-white/15 dark:bg-white/5">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                    No featured listings yet
                  </p>
                  <p className="text-slate-400 dark:text-slate-500">
                    Be the first to add a listing to the marketplace.
                  </p>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {featuredListings.map((listing) => (
                    <article key={listing._id} className="flex flex-col rounded-2xl border border-slate-100 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/5">
                      <div className="relative flex h-28 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-100 to-violet-100 text-fuchsia-700 dark:from-fuchsia-500/20 dark:to-violet-500/20 dark:text-fuchsia-300">
                        {listing.images[0] ? (
                          <Image
                            src={listing.images[0]}
                            alt={listing.title}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 50vw, 240px"
                            className="rounded-xl object-cover"
                          />
                        ) : (
                          <SmartphoneIcon className="size-12" strokeWidth={1.5} aria-hidden />
                        )}
                      </div>
                      <p className="mt-3 text-sm font-semibold text-slate-950 dark:text-white">
                        {listing.title}
                      </p>
                      {listing.description && <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">{listing.description}</p>}
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        {categories.find((category) => category._id === listing.categoryId)?.name ?? "Category unavailable"}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="rounded-full bg-fuchsia-100 px-2 py-1 font-medium text-fuchsia-800 dark:bg-fuchsia-400/15 dark:text-fuchsia-200">{listing.condition}</span>
                        <span>{listing.location || "Location unavailable"}</span>
                      </div>
                      <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                        <p className="font-bold text-fuchsia-700 dark:text-fuchsia-300">
                          {formatPrice(listing.price)}
                        </p>
                        <Link
                          href={`/listings/${encodeURIComponent(listing._id)}`}
                          className="text-xs font-semibold text-fuchsia-700 hover:underline dark:text-fuchsia-300"
                        >
                          View Details
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {featuredListings.length > 0 && (
                <nav aria-label="Listing pages" className="mt-6 flex items-center justify-center gap-3">
                  <span className="text-sm text-slate-600 dark:text-slate-300">
                    Showing {featuredListings.length} of 6 featured listings
                  </span>
                </nav>
              )}
            </div>
          </section>

          <section aria-labelledby="how-it-works-heading" className="mt-8 lg:mt-12">
            <div className="bg-white dark:bg-[#100b17] rounded-2xl p-6 shadow-sm dark:border-white/10">
              <h2 id="how-it-works-heading" className="text-xl font-semibold tracking-tight mb-6 text-slate-950 dark:text-white">
                How Bechedaw.com Works
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex items-start gap-3">
                  <span className="size-6 text-fuchsia-500 flex-shrink-0 aria-hidden">1</span>
                  <div>
                    <p className="font-medium text-slate-950 dark:text-white">Register</p>
                    <p className="text-slate-500 dark:text-slate-400 text-xs">Create your buyer or seller account</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="size-6 text-fuchsia-500 flex-shrink-0 aria-hidden">2</span>
                  <div>
                    <p className="font-medium text-slate-950 dark:text-white">List & Browse</p>
                    <p className="text-slate-500 dark:text-slate-400 text-xs">Add items with photos and descriptions, or explore marketplace finds</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="size-6 text-fuchsia-500 flex-shrink-0 aria-hidden">3</span>
                  <div>
                    <p className="font-medium text-slate-950 dark:text-white">Buy & Pay</p>
                      <p className="text-slate-500 dark:text-slate-400 text-xs">Complete checkout through Stripe</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="size-6 text-fuchsia-500 flex-shrink-0 aria-hidden">4</span>
                  <div>
                    <p className="font-medium text-slate-950 dark:text-white">Review & Rate</p>
                    <p className="text-slate-500 dark:text-slate-400 text-xs">Leave a rating and review after delivery</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <MotionConfig reducedMotion="user">
          <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} aria-labelledby="popular-categories-heading" className="mt-12 lg:mt-16">
            <h2 id="popular-categories-heading" className="mb-5 text-xl font-semibold tracking-tight">Browse Categories</h2>
            {loading ? (
              <div role="status" className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                {Array.from({ length: 5 }, (_, index) => <div key={index} className="h-32 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" />)}
                <span className="sr-only">Loading categories</span>
              </div>
            ) : categories.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                {categories.map((category) => (
                  <Link key={category._id} href={`/listings?categoryId=${encodeURIComponent(category._id)}`}
                    className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition-transform hover:-translate-y-1 dark:border-white/10 dark:bg-[#100b17]">
                    <div className="relative grid h-24 place-items-center bg-fuchsia-50 dark:bg-fuchsia-400/10">
                      {category.image ? <Image src={category.image} alt="" fill unoptimized className="object-cover" /> :
                        <TagsIcon className="size-8 text-fuchsia-600 dark:text-fuchsia-300" aria-hidden />}
                    </div>
                    <p className="px-3 py-3 text-sm font-semibold">{category.name}</p>
                  </Link>
                ))}
              </div>
            ) : <p className="text-sm text-slate-500">{error ? "Categories are temporarily unavailable." : "No categories available yet."}</p>}
          </motion.section>
          </MotionConfig>

          <section aria-labelledby="why-choose-heading" className="mt-12 lg:mt-16">
            <div className="bg-white dark:bg-[#100b17] rounded-2xl p-6 shadow-sm dark:border-white/10">
              <h2 id="why-choose-heading" className="text-xl font-semibold tracking-tight mb-6 text-slate-950 dark:text-white">
                Why Choose Bechedaw.com
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-fuchsia-50/50 dark:bg-fuchsia-500/10">
                  <ShieldCheckIcon className="size-5 text-fuchsia-400" aria-hidden />
                  <div>
                    <p className="font-medium text-slate-950 dark:text-white">Verified Sellers</p>
                    <p className="text-slate-500 dark:text-slate-400 text-xs">All sellers go through verification</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 rounded-xl bg-fuchsia-50/50 dark:bg-fuchsia-500/10">
                  <PackageCheckIcon className="size-5 text-fuchsia-400" aria-hidden />
                  <div>
                    <p className="font-medium text-slate-950 dark:text-white">Moderated Listings</p>
                    <p className="text-slate-500 dark:text-slate-400 text-xs">Every listing is reviewed before going live</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 rounded-xl bg-fuchsia-50/50 dark:bg-fuchsia-500/10">
                  <SparklesIcon className="size-5 text-fuchsia-400" aria-hidden />
                  <div>
                    <p className="font-medium text-slate-950 dark:text-white">Secure Payments</p>
                    <p className="text-slate-500 dark:text-slate-400 text-xs">Stripe and SSLCommerz protected transactions</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 rounded-xl bg-fuchsia-50/50 dark:bg-fuchsia-500/10">
                  <StarIcon className="size-5 text-fuchsia-400" aria-hidden />
                  <div>
                    <p className="font-medium text-slate-950 dark:text-white">Community Reviews</p>
                    <p className="text-slate-500 dark:text-slate-400 text-xs">Build seller trust through ratings</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 rounded-xl bg-fuchsia-50/50 dark:bg-fuchsia-500/10">
                  <SmartphoneIcon className="size-5 text-fuchsia-400" aria-hidden />
                  <div>
                    <p className="font-medium text-slate-950 dark:text-white">AI Assistant</p>
                    <p className="text-slate-500 dark:text-slate-400 text-xs">Bechedaw Assistant for product recommendations</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-fuchsia-50 p-6 dark:bg-fuchsia-400/10">
            <div>
              <h2 className="text-xl font-semibold">Ready to sell?</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Create an account and apply to sell on Bechedaw.</p>
            </div>
            <Link href="/sign-up" className="inline-flex items-center gap-2 rounded-xl bg-fuchsia-700 px-5 py-3 text-sm font-semibold text-white hover:bg-fuchsia-600">
              Start Selling <ArrowRightIcon className="size-4" aria-hidden />
            </Link>
          </section>
        </div>
      </div>
    </div>
    </>
  )
}
