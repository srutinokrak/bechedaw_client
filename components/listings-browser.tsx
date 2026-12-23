"use client"

import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  PackageSearch,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react"

import {
  getCategories,
  getListings,
  type Category,
  type Listing,
} from "@/lib/marketplace-api"

type Props = {
  initialSearch: string
  initialCategoryId: string
}

function listingImageUrl(value: string | undefined): string | null {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null
  } catch {
    return null
  }
}

function formatPrice(price: number): string {
  return `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(price)}`
}

function ListingCard({
  listing,
  categoryName,
}: {
  listing: Listing
  categoryName: string
}) {
  const image = listingImageUrl(listing.images[0])

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-[0_18px_40px_rgba(76,29,149,0.12)] dark:border-white/10 dark:bg-[#100c16] dark:hover:border-violet-400/40">
      <Link
        href={`/listings/${encodeURIComponent(listing._id)}`}
        aria-label={`View ${listing.title}`}
        className="relative block aspect-[4/3] overflow-hidden bg-gradient-to-br from-fuchsia-100 to-violet-100 dark:from-fuchsia-500/10 dark:to-violet-500/15"
      >
        {image ? (
          <Image
            src={image}
            alt={listing.title}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="grid h-full place-items-center text-violet-600 dark:text-violet-300">
            <PackageSearch className="size-14" strokeWidth={1.4} aria-hidden="true" />
          </span>
        )}
        {listing.isFeatured && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-violet-800 shadow-sm">
            <Sparkles className="size-3" aria-hidden="true" /> Featured
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-medium text-violet-700 dark:text-violet-300">
            {categoryName}
          </span>
          <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium capitalize text-slate-600 dark:bg-white/5 dark:text-slate-300">
            {listing.condition}
          </span>
        </div>
        <Link
          href={`/listings/${encodeURIComponent(listing._id)}`}
          className="mt-2 line-clamp-1 text-base font-semibold text-slate-950 hover:text-violet-700 dark:text-white dark:hover:text-violet-300"
        >
          {listing.title}
        </Link>
        <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500 dark:text-slate-400">
          {listing.description}
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-lg font-bold text-violet-800 dark:text-violet-300">
              {formatPrice(listing.price)}
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <MapPin className="size-3.5" aria-hidden="true" />
              <span className="line-clamp-1">{listing.location}</span>
            </p>
          </div>
          <Link
            href={`/listings/${encodeURIComponent(listing._id)}`}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg bg-violet-50 px-3 text-xs font-semibold text-violet-800 transition group-hover:bg-violet-100 dark:bg-violet-400/10 dark:text-violet-200 dark:group-hover:bg-violet-400/20"
          >
            Details <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  )
}

export function ListingsBrowser({ initialSearch, initialCategoryId }: Props) {
  const [categories, setCategories] = useState<Category[]>([])
  const [listings, setListings] = useState<Listing[]>([])
  const [search, setSearch] = useState(initialSearch)
  const [submittedSearch, setSubmittedSearch] = useState(initialSearch)
  const [categoryId, setCategoryId] = useState(initialCategoryId)
  const [condition, setCondition] = useState("")
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [sort, setSort] = useState("newest")
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let active = true
    getCategories()
      .then((result) => {
        if (active) setCategories(result)
      })
      .catch(() => {
        if (active) setCategories([])
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    const query = new URLSearchParams({ page: String(page), limit: "12" })
    if (submittedSearch) query.set("search", submittedSearch)
    if (categoryId) query.set("categoryId", categoryId)
    if (condition) query.set("condition", condition)
    if (minPrice) query.set("minPrice", minPrice)
    if (maxPrice) query.set("maxPrice", maxPrice)
    if (sort === "price-asc") {
      query.set("sortBy", "price")
      query.set("sortOrder", "asc")
    } else if (sort === "price-desc") {
      query.set("sortBy", "price")
      query.set("sortOrder", "desc")
    } else if (sort === "popular") {
      query.set("sortBy", "views")
      query.set("sortOrder", "desc")
    } else {
      query.set("sortBy", "createdAt")
      query.set("sortOrder", "desc")
    }

    getListings(query)
      .then((result) => {
        if (!active) return
        setListings(result.listings)
        setTotal(result.pagination.total)
        setTotalPages(result.pagination.totalPages)
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Could not load listings.")
          setListings([])
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, submittedSearch, categoryId, condition, minPrice, maxPrice, sort, refresh])

  const beginSearch = useCallback(() => {
    setLoading(true)
    setError(null)
  }, [])

  const retry = useCallback(() => {
    beginSearch()
    setRefresh((value) => value + 1)
  }, [beginSearch])

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    beginSearch()
    setPage(1)
    setSubmittedSearch(search.trim())
  }

  function updateFilter(
    setter: (value: string) => void,
    value: string,
  ) {
    beginSearch()
    setter(value)
    setPage(1)
  }

  function changePage(nextPage: number) {
    beginSearch()
    setPage(nextPage)
  }

  return (
    <main className="min-h-[60vh] bg-[#faf8ff] px-4 py-10 text-slate-950 dark:bg-[#090710] dark:text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#4c208f] via-[#6827b6] to-[#902bbd] px-6 py-10 text-white shadow-[0_24px_70px_rgba(76,29,149,0.2)] sm:px-10 sm:py-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full border-[40px] border-white/5"
          />
          <div className="relative max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90">
              <PackageSearch className="size-4" aria-hidden="true" />
              Community marketplace
            </p>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-5xl">
              Find your next great find.
            </h1>
            <p className="mt-3 text-sm leading-6 text-white/75 sm:text-base">
              Browse useful pre-owned items from trusted sellers in your area.
            </p>
          </div>
        </div>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#100c16]">
            <h2 className="flex items-center gap-2 font-semibold">
              <SlidersHorizontal className="size-4 text-violet-600 dark:text-violet-300" aria-hidden="true" />
              Filters
            </h2>
            <form onSubmit={applyFilters} className="mt-5 space-y-4">
              <div>
                <label htmlFor="category" className="mb-1.5 block text-sm font-medium">
                  Category
                </label>
                <select
                  id="category"
                  value={categoryId}
                  onChange={(event) => updateFilter(setCategoryId, event.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:border-white/10 dark:bg-[#181321]"
                >
                  <option value="">All categories</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="condition" className="mb-1.5 block text-sm font-medium">
                  Condition
                </label>
                <select
                  id="condition"
                  value={condition}
                  onChange={(event) => updateFilter(setCondition, event.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:border-white/10 dark:bg-[#181321]"
                >
                  <option value="">Any condition</option>
                  <option value="new">New</option>
                  <option value="like-new">Like new</option>
                  <option value="used">Used</option>
                  <option value="refurbished">Refurbished</option>
                </select>
              </div>

              <fieldset>
                <legend className="mb-1.5 text-sm font-medium">Price range (BDT)</legend>
                <div className="grid grid-cols-2 gap-2">
                  <label>
                    <span className="sr-only">Minimum price</span>
                    <input
                      type="number"
                      min="0"
                      value={minPrice}
                      onChange={(event) => updateFilter(setMinPrice, event.target.value)}
                      placeholder="Min"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:bg-[#181321]"
                    />
                  </label>
                  <label>
                    <span className="sr-only">Maximum price</span>
                    <input
                      type="number"
                      min="0"
                      value={maxPrice}
                      onChange={(event) => updateFilter(setMaxPrice, event.target.value)}
                      placeholder="Max"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:bg-[#181321]"
                    />
                  </label>
                </div>
              </fieldset>

              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-violet-600 px-4 text-sm font-semibold text-white transition hover:opacity-90"
              >
                <Search className="size-4" aria-hidden="true" /> Apply filters
              </button>
            </form>
          </aside>

          <section aria-labelledby="listing-results-heading">
            <form onSubmit={applyFilters} className="flex flex-col gap-3 sm:flex-row">
              <label className="relative min-w-0 flex-1">
                <span className="sr-only">Search listings</span>
                <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-violet-500" aria-hidden="true" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products or descriptions..."
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-4 pl-10 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:border-white/10 dark:bg-[#100c16]"
                />
              </label>
              <button
                type="submit"
                className="h-12 rounded-xl bg-violet-800 px-6 text-sm font-semibold text-white transition hover:bg-violet-700"
              >
                Search
              </button>
            </form>

            <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 id="listing-results-heading" className="text-xl font-semibold tracking-tight">
                  Browse listings
                </h2>
                {!loading && !error && (
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {total} {total === 1 ? "item" : "items"} found
                  </p>
                )}
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                Sort by
                <select
                  value={sort}
                  onChange={(event) => updateFilter(setSort, event.target.value)}
                  className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-violet-500 dark:border-white/10 dark:bg-[#100c16] dark:text-white"
                >
                  <option value="newest">Newest</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                  <option value="popular">Most popular</option>
                </select>
              </label>
            </div>

            {error && (
              <div role="alert" className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-200">
                <p>{error}</p>
                <button type="button" onClick={retry} className="mt-3 inline-flex items-center gap-2 font-semibold underline underline-offset-4">
                  <RefreshCw className="size-4" aria-hidden="true" /> Try again
                </button>
              </div>
            )}

            {loading && (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }, (_, index) => (
                  <div
                    key={index}
                    className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/5"
                  />
                ))}
              </div>
            )}

            {!loading && !error && listings.length === 0 && (
              <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-white/15 dark:bg-white/5">
                <PackageSearch className="mx-auto size-10 text-violet-500" aria-hidden="true" />
                <h3 className="mt-4 font-semibold">No listings match those filters</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Try a different search or remove a filter.
                </p>
              </div>
            )}

            {!loading && !error && listings.length > 0 && (
              <>
                <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {listings.map((listing) => (
                    <ListingCard
                      key={listing._id}
                      listing={listing}
                      categoryName={
                        categories.find((category) => category._id === listing.categoryId)?.name ??
                        "Category unavailable"
                      }
                    />
                  ))}
                </div>

                {totalPages > 1 && (
                  <nav aria-label="Listing pages" className="mt-8 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => changePage(Math.max(1, page - 1))}
                      className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium disabled:opacity-40 dark:border-white/10 dark:bg-[#100c16]"
                    >
                      <ArrowLeft className="size-4" aria-hidden="true" /> Previous
                    </button>
                    <span className="text-sm text-slate-600 dark:text-slate-300">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => changePage(Math.min(totalPages, page + 1))}
                      className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium disabled:opacity-40 dark:border-white/10 dark:bg-[#100c16]"
                    >
                      Next <ArrowRight className="size-4" aria-hidden="true" />
                    </button>
                  </nav>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
