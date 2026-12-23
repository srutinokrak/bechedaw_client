"use client"

import Image from "next/image"
import Link from "next/link"
import { use, useEffect, useState, type FormEvent } from "react"
import { ArrowLeft, LoaderCircle, MapPin, PackageSearch, RefreshCw, ShieldCheck } from "lucide-react"

import { useSession } from "@/lib/auth-client"
import { createCheckoutSession, createOrderForCheckout } from "@/lib/dashboard-api"
import { getCategories, getListing, type Category, type Listing } from "@/lib/marketplace-api"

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

export default function ListingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const { data: session, isPending: sessionPending } = useSession()
  const [listing, setListing] = useState<Listing | null>(null)
  const [category, setCategory] = useState<Category | null>(null)
  const [categoryError, setCategoryError] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retry, setRetry] = useState(0)
  const [shippingAddress, setShippingAddress] = useState("")
  const [pendingOrder, setPendingOrder] = useState<{ listingId: string; orderId: string } | null>(null)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [checkoutPending, setCheckoutPending] = useState(false)

  useEffect(() => {
    let active = true
    void getListing(id)
      .then(async (listingResult) => {
        if (!active) return
        setListing(listingResult)
        setError(null)
        try {
          const categories = await getCategories()
          if (active) {
            setCategory(categories.find((item) => item._id === listingResult.categoryId) ?? null)
            setCategoryError(false)
          }
        } catch {
          if (active) {
            setCategory(null)
            setCategoryError(true)
          }
        }
      })
      .catch((cause: unknown) => {
        if (!active) return
        setError(cause instanceof Error ? cause.message : "Could not load this listing.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id, retry])

  const image = listingImageUrl(listing?.images[0])
  const role = session?.user?.role
  const canPurchase = role === "user" || role === "seller"
  const pendingOrderId =
    listing && pendingOrder?.listingId === listing._id ? pendingOrder.orderId : null

  async function handleBuyNow(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!listing) return

    setCheckoutPending(true)
    setCheckoutError(null)
    try {
      let orderId = pendingOrderId
      if (!orderId) {
        const { order } = await createOrderForCheckout({
          listingId: listing._id,
          shippingAddress,
        })
        orderId = order._id
        setPendingOrder({ listingId: listing._id, orderId })
      }
      const { checkoutUrl } = await createCheckoutSession(orderId)
      const checkout = new URL(checkoutUrl)
      if (checkout.protocol !== "https:" || checkout.hostname !== "checkout.stripe.com") {
        throw new Error("The payment provider returned an invalid checkout URL.")
      }
      window.location.assign(checkout.href)
    } catch (cause) {
      setCheckoutError(
        cause instanceof Error ? cause.message : "Could not start secure checkout. Please try again.",
      )
    } finally {
      setCheckoutPending(false)
    }
  }

  return (
    <main className="min-h-[60vh] bg-[#faf8ff] px-4 py-10 text-slate-950 dark:bg-[#090710] dark:text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/listings"
          className="inline-flex items-center gap-2 text-sm font-semibold text-violet-800 hover:text-fuchsia-700 dark:text-violet-300"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to listings
        </Link>

        {loading && (
          <div className="mt-6 grid animate-pulse gap-8 lg:grid-cols-2">
            <div className="aspect-[4/3] rounded-3xl bg-slate-200 dark:bg-white/10" />
            <div className="space-y-4 py-4">
              <div className="h-5 w-32 rounded bg-slate-200 dark:bg-white/10" />
              <div className="h-10 w-3/4 rounded bg-slate-200 dark:bg-white/10" />
              <div className="h-8 w-40 rounded bg-slate-200 dark:bg-white/10" />
              <div className="h-24 rounded bg-slate-200 dark:bg-white/10" />
            </div>
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-200"
          >
            <p>{error}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true)
                setRetry((value) => value + 1)
              }}
              className="mt-3 inline-flex items-center gap-2 font-semibold underline underline-offset-4"
            >
              <RefreshCw className="size-4" aria-hidden="true" /> Try again
            </button>
          </div>
        )}

        {!loading && !error && listing && (
          <article className="mt-6 grid gap-8 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#100c16] sm:p-6 lg:grid-cols-2 lg:gap-10">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-fuchsia-100 to-violet-100 dark:from-fuchsia-500/10 dark:to-violet-500/15">
              {image ? (
                <Image
                  src={image}
                  alt={listing.title}
                  fill
                  unoptimized
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <span className="grid h-full place-items-center text-violet-600 dark:text-violet-300">
                  <PackageSearch className="size-16" strokeWidth={1.4} aria-hidden="true" />
                </span>
              )}
            </div>

            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-800 dark:bg-violet-400/10 dark:text-violet-200">
                  {category?.name ?? "Category unavailable"}
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-600 dark:bg-white/5 dark:text-slate-300">
                  {listing.condition}
                </span>
              </div>
              {categoryError && (
                <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                  Category details are temporarily unavailable.
                </p>
              )}

              <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                {listing.title}
              </h1>
              <p className="mt-3 text-2xl font-bold text-violet-800 dark:text-violet-300">
                {formatPrice(listing.price)}
              </p>
              <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-600 dark:text-slate-300">
                {listing.description}
              </p>
              <p className="mt-5 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <MapPin className="size-4 text-violet-600 dark:text-violet-300" aria-hidden="true" />
                {listing.location}
              </p>
              <div className="mt-6 flex items-start gap-3 rounded-2xl bg-violet-50 p-4 text-sm text-violet-950 dark:bg-violet-400/10 dark:text-violet-100">
                <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                <p>Listings are reviewed by Bechedaw before being made available to the community.</p>
              </div>
              {sessionPending ? (
                <div role="status" className="mt-7 flex h-12 items-center justify-center gap-2 rounded-xl bg-violet-50 text-sm font-medium text-violet-800 dark:bg-violet-400/10 dark:text-violet-200">
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  Checking your sign-in status…
                </div>
              ) : canPurchase ? (
                <form onSubmit={handleBuyNow} className="mt-7 space-y-3">
                  <label htmlFor="shipping-address" className="block text-sm font-medium">
                    Shipping address
                  </label>
                  <textarea
                    id="shipping-address"
                    required
                    minLength={5}
                    disabled={checkoutPending || Boolean(pendingOrderId)}
                    value={shippingAddress}
                    onChange={(event) => setShippingAddress(event.target.value)}
                    placeholder="Enter your delivery address"
                    className="min-h-24 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-[#181321]"
                  />
                  {pendingOrderId && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      This address is saved with your pending order.
                    </p>
                  )}
                  {checkoutError && (
                    <p role="alert" className="text-sm text-red-700 dark:text-red-300">
                      {checkoutError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={checkoutPending}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-800 px-6 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {checkoutPending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
                    {checkoutPending
                      ? "Starting secure checkout…"
                      : pendingOrderId
                        ? "Retry secure checkout"
                        : "Buy Now"}
                  </button>
                </form>
              ) : role === "admin" ? (
                <p className="mt-7 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-600 dark:bg-white/5 dark:text-slate-300">
                  Purchases are available to buyer and seller accounts.
                </p>
              ) : (
                <>
                  <Link
                    href={`/sign-in?callbackURL=${encodeURIComponent(`/listings/${id}`)}`}
                    className="mt-7 inline-flex h-12 items-center justify-center rounded-xl bg-violet-800 px-6 text-sm font-semibold text-white transition hover:bg-violet-700"
                  >
                    Sign in to continue
                  </Link>
                  <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                    Sign in to continue to secure checkout.
                  </p>
                </>
              )}
            </div>
          </article>
        )}
      </div>
    </main>
  )
}
