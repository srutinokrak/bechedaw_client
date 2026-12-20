"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowRight, Boxes, FolderOpen, RefreshCw } from "lucide-react"

import { getCategories, type Category } from "@/lib/marketplace-api"

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    getCategories()
      .then((result) => {
        if (active) setCategories(result)
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Could not load categories.")
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <main className="min-h-[60vh] bg-[#faf8ff] px-4 py-12 text-slate-950 dark:bg-[#090710] dark:text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#4c208f] via-[#6827b6] to-[#902bbd] px-6 py-10 text-white shadow-[0_24px_70px_rgba(76,29,149,0.2)] sm:px-10 sm:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full border-[40px] border-white/5"
          />
          <div className="relative max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90">
              <Boxes className="size-4" aria-hidden="true" />
              Explore the marketplace
            </p>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-5xl">
              Browse by category
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
              Find useful pre-owned goods from people in your community.
            </p>
          </div>
        </div>

        <section aria-labelledby="category-list-heading" className="mt-10">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 id="category-list-heading" className="text-xl font-semibold tracking-tight">
                All categories
              </h2>
              {!loading && !error && (
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {categories.length} {categories.length === 1 ? "category" : "categories"} available
                </p>
              )}
            </div>
            <Link
              href="/listings"
              className="hidden items-center gap-2 text-sm font-semibold text-violet-700 hover:text-fuchsia-700 dark:text-violet-300 dark:hover:text-fuchsia-300 sm:inline-flex"
            >
              View all listings <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          {loading && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div
                  key={index}
                  className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/5"
                />
              ))}
            </div>
          )}

          {error && (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-200">
              <p>{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-3 inline-flex items-center gap-2 font-semibold underline underline-offset-4"
              >
                <RefreshCw className="size-4" aria-hidden="true" /> Try again
              </button>
            </div>
          )}

          {!loading && !error && categories.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-white/15 dark:bg-white/5">
              <FolderOpen className="mx-auto size-9 text-violet-500" aria-hidden="true" />
              <h3 className="mt-4 font-semibold">No categories yet</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Please check back soon for new marketplace categories.
              </p>
            </div>
          )}

          {!loading && !error && categories.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category, index) => (
                <Link
                  key={category._id}
                  href={`/listings?categoryId=${encodeURIComponent(category._id)}`}
                  className="group relative flex min-h-36 items-center gap-5 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-[0_18px_40px_rgba(76,29,149,0.1)] dark:border-white/10 dark:bg-[#100c16] dark:hover:border-violet-400/40"
                >
                  <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-fuchsia-100 to-violet-100 text-violet-700 transition group-hover:scale-105 dark:from-fuchsia-500/15 dark:to-violet-500/20 dark:text-violet-200">
                    <Boxes className="size-6" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                      {category.name}
                    </span>
                    <span className="mt-1 line-clamp-2 block text-sm leading-5 text-slate-500 dark:text-slate-400">
                      {category.description || "Browse available community listings."}
                    </span>
                  </span>
                  <ArrowRight className="size-5 shrink-0 text-violet-500 transition group-hover:translate-x-1" aria-hidden="true" />
                  <span className="pointer-events-none absolute -right-8 -bottom-12 size-28 rounded-full bg-violet-500/5" aria-hidden="true" />
                  <span className="sr-only">Browse category {index + 1}</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
