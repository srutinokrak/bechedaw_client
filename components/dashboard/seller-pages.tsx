"use client"

import { useFeedbackState } from "@/components/feedback-toasts"

import Link from "next/link"
import { useCallback, useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, Pencil, Plus, Star, Trash2 } from "lucide-react"
import { getCategories, type Category } from "@/lib/marketplace-api"
import {
  deleteSellerListing,
  getMyPayments,
  getSellerListings,
  getSellerReviews,
  getSellerSales,
  markOrderShipped,
  markSaleDelivered,
  saveListing,
  type DashboardListing,
  type DashboardOrder,
  type DashboardPayment,
  type DashboardReview,
} from "@/lib/dashboard-api"
import {
  DashboardEmpty,
  DashboardError,
  DashboardHeading,
  DashboardLoading,
  DashboardPanel,
  formatDashboardPrice,
  StatusBadge,
} from "./dashboard-ui"

function formatDate(value: string | undefined) {
  if (!value) return "—"
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date)
}

export function SellerReviewsPage({ sellerId }: { sellerId: string }) {
  const [reviews, setReviews] = useState<DashboardReview[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useFeedbackState("error")
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      setLoading(true)
      setError(null)
      return getSellerReviews(sellerId).then(({ reviews: result }) => {
        if (active) setReviews(result)
      })
    }).catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : "Could not load seller reviews.")
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [sellerId, revision, setError])

  return (
    <>
      <DashboardHeading eyebrow="Seller workspace" title="Seller reviews" description="Ratings and comments from buyers of your listings." />
      {loading && <DashboardLoading label="Loading seller reviews" />}
      {!loading && error && <DashboardError message={error} onRetry={() => setRevision((value) => value + 1)} />}
      {!loading && !error && reviews.length === 0 && <DashboardEmpty title="No reviews yet" description="Buyer reviews will appear here after delivered orders are reviewed." />}
      {!loading && !error && reviews.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-2">
          {reviews.map((review) => (
            <article key={review._id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#100c16]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Link href={`/listings/${encodeURIComponent(review.listingId)}`} className="break-all font-semibold text-violet-700 hover:underline dark:text-violet-300">{review.listing?.title ?? `Listing ${review.listingId}`}</Link>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{formatDate(review.createdAt)}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-400/10 dark:text-amber-200"><Star className="size-3 fill-current" />{review.rating}/5</span>
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">{review.comment}</p>
              <p className="mt-4 break-all text-xs text-slate-400">Order {review.orderId}</p>
            </article>
          ))}
        </div>
      )}
    </>
  )
}

export function SellerListingsPage() {
  const [listings, setListings] = useState<DashboardListing[]>([])
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useFeedbackState("error")
  const [message, setMessage] = useFeedbackState("success")
  const [revision, setRevision] = useState(0)

  const load = useCallback(() => {
    Promise.resolve()
      .then(() => {
        setLoading(true)
        setError(null)
        return getSellerListings()
      })
      .then(({ listings: result }) => setListings(result))
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load your listings."))
      .finally(() => setLoading(false))
  }, [setError])
  useEffect(() => load(), [load, revision])

  const visibleListings = useMemo(() => listings.filter((listing) => {
    const matchesText = !search || `${listing.title} ${listing.description}`.toLowerCase().includes(search.toLowerCase())
    return matchesText && (!status || listing.status === status)
  }), [listings, search, status])

  async function handleDelete(listing: DashboardListing) {
    if (!window.confirm(`Delete "${listing.title}"? Historical order records will be retained.`)) return
    try {
      await deleteSellerListing(listing._id)
      setMessage("Listing removed from your active listings.")
      setRevision((value) => value + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete listing.")
    }
  }

  return (
    <>
      <DashboardHeading
        eyebrow="Seller workspace"
        title="My listings"
        description="Track listing price, moderation status, views, and creation date."
        action={<Link href="/dashboard/seller/listings/create" className="inline-flex items-center gap-2 rounded-xl bg-violet-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"><Plus className="size-4" />Create listing</Link>}
      />
      {message && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-200">{message}</p>}
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_200px]">
        <label className="text-sm font-medium">Search listings
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Title or description" className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#100c16]" />
        </label>
        <label className="text-sm font-medium">Status
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#100c16]">
            <option value="">All statuses</option>
            {["pending", "active", "approved", "sold", "rejected"].map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      </div>
      {loading && <DashboardLoading label="Loading seller listings" />}
      {!loading && error && <DashboardError message={error} onRetry={() => setRevision((value) => value + 1)} />}
      {!loading && !error && visibleListings.length === 0 && <DashboardEmpty title={listings.length ? "No listings match these filters" : "No listings yet"} description={listings.length ? "Try another search or status." : "Create your first listing to get started. It will be sent for administrator approval."} />}
      {!loading && !error && visibleListings.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#100c16]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[790px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 dark:bg-white/5 dark:text-slate-400">
                <tr><th className="px-5 py-3">Listing</th><th className="px-5 py-3">Price</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Views</th><th className="px-5 py-3">Created</th><th className="px-5 py-3">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {visibleListings.map((listing) => (
                  <tr key={listing._id}>
                    <td className="px-5 py-4">
                      <p className="font-semibold">{listing.title}</p>
                      <p className="mt-1 max-w-xs truncate text-xs text-slate-500 dark:text-slate-400">{listing._id}</p>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">{formatDashboardPrice(listing.price)}</td>
                    <td className="px-5 py-4"><StatusBadge status={listing.status} /></td>
                    <td className="px-5 py-4">{listing.views}</td>
                    <td className="px-5 py-4 whitespace-nowrap">{formatDate(listing.createdAt)}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Link href={`/dashboard/seller/listings/${listing._id}/edit`} aria-label={`Edit ${listing.title}`} className="text-violet-700 hover:text-violet-900 dark:text-violet-300"><Pencil className="size-4" /></Link>
                        <button type="button" onClick={() => handleDelete(listing)} aria-label={`Delete ${listing.title}`} className="text-red-600 hover:text-red-800 dark:text-red-300"><Trash2 className="size-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  )
}

export function ListingEditorPage({ listingId }: { listingId?: string }) {
  const router = useRouter()
  const [listing, setListing] = useState<DashboardListing | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(Boolean(listingId))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useFeedbackState("error")

  const load = useCallback(() => {
    Promise.resolve()
      .then(() => {
        setLoading(true)
        setError(null)
        const requests: [Promise<Category[]>, Promise<DashboardListing | null>] = [
          getCategories(),
          listingId
            ? getSellerListings().then(({ listings }) => {
                const ownedListing = listings.find((item) => item._id === listingId)
                if (!ownedListing) throw new Error("Listing not found in your seller account.")
                return ownedListing
              })
            : Promise.resolve(null),
        ]
        return Promise.all(requests)
      })
      .then(([categoryResult, listingResult]) => {
        setCategories(categoryResult)
        setListing(listingResult)
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load the listing form."))
      .finally(() => setLoading(false))
  }, [listingId, setError])
  useEffect(() => load(), [load])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const images = String(formData.get("images") ?? "")
      .split(/\r?\n|,/)
      .map((image) => image.trim())
      .filter(Boolean)
    const conditionValue = String(formData.get("condition") ?? "")
    const validConditions: DashboardListing["condition"][] = ["new", "like-new", "used", "refurbished"]
    if (!validConditions.includes(conditionValue as DashboardListing["condition"])) {
      setError("Choose a valid listing condition.")
      return
    }
    const input = {
      title: String(formData.get("title") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      categoryId: String(formData.get("categoryId") ?? ""),
      condition: conditionValue as DashboardListing["condition"],
      price: Number(formData.get("price")),
      location: String(formData.get("location") ?? "").trim(),
      images,
    }
    if (images.length === 0 || images.some((value) => {
      try {
        const url = new URL(value)
        return url.protocol !== "http:" && url.protocol !== "https:"
      } catch {
        return true
      }
    })) {
      setError("Enter one or more valid HTTP or HTTPS image URLs.")
      return
    }
    setSaving(true)
    setError(null)
    try {
      await saveListing(input, listingId)
      router.push("/dashboard/seller/listings")
      router.refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save this listing.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <DashboardHeading eyebrow="Seller workspace" title={listingId ? "Edit listing" : "Create a listing"} description={listingId ? "Changes will be reviewed again before this listing is publicly available." : "Complete the listing details. New listings are submitted as pending for administrator review."} action={<Link href="/dashboard/seller/listings" className="text-sm font-semibold text-violet-700 dark:text-violet-300">Back to listings</Link>} />
      {loading && <DashboardLoading label="Loading listing form" />}
      {!loading && error && !categories.length && <DashboardError message={error} onRetry={load} />}
      {!loading && categories.length > 0 && (
        <DashboardPanel title="Listing details">
          {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-400/10 dark:text-red-200">{error}</p>}
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium md:col-span-2">Title
              <input required minLength={3} maxLength={120} name="title" defaultValue={listing?.title ?? ""} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#0d0a12]" />
            </label>
            <label className="text-sm font-medium md:col-span-2">Description
              <textarea required minLength={10} maxLength={5000} rows={5} name="description" defaultValue={listing?.description ?? ""} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-[#0d0a12]" />
            </label>
            <label className="text-sm font-medium">Category
              <select required name="categoryId" defaultValue={listing?.categoryId ?? ""} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#0d0a12]">
                <option value="" disabled>Select a category</option>
                {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
              </select>
            </label>
            <label className="text-sm font-medium">Condition
              <select required name="condition" defaultValue={listing?.condition ?? "used"} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#0d0a12]">
                <option value="new">New</option><option value="like-new">Like new</option><option value="used">Used</option><option value="refurbished">Refurbished</option>
              </select>
            </label>
            <label className="text-sm font-medium">Price (BDT)
              <input required type="number" min="1" step="1" name="price" defaultValue={listing?.price ?? ""} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#0d0a12]" />
            </label>
            <label className="text-sm font-medium">Location
              <input required minLength={2} name="location" defaultValue={listing?.location ?? ""} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#0d0a12]" />
            </label>
            <label className="text-sm font-medium md:col-span-2">Image URLs
              <textarea required name="images" rows={3} defaultValue={listing?.images.join("\n") ?? ""} placeholder="One HTTP or HTTPS image URL per line" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-[#0d0a12]" />
              <span className="mt-1 block text-xs font-normal text-slate-500 dark:text-slate-400">Provide direct image URLs separated by new lines. Upload storage is not configured in the current project.</span>
            </label>
            <div className="md:col-span-2">
              <button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-violet-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50">{saving ? "Saving…" : listingId ? "Save changes" : "Submit for review"}<ArrowRight className="size-4" /></button>
            </div>
          </form>
        </DashboardPanel>
      )}
    </>
  )
}

export function SellerSalesPage() {
  const [orders, setOrders] = useState<DashboardOrder[]>([])
  const [payments, setPayments] = useState<DashboardPayment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useFeedbackState("error")
  const [revision, setRevision] = useState(0)

  const load = useCallback(() => {
    Promise.resolve()
      .then(() => {
        setLoading(true)
        setError(null)
        return Promise.all([getSellerSales(), getMyPayments()])
      })
      .then(([{ orders: sales }, { payments: history }]) => {
        setOrders(sales)
        setPayments(history.filter((payment) => sales.some((order) => order._id === payment.orderId)))
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load seller sales."))
      .finally(() => setLoading(false))
  }, [setError])
  useEffect(() => load(), [load, revision])

  async function updateOrder(order: DashboardOrder, action: "ship" | "deliver") {
    if (!window.confirm(action === "ship" ? "Mark this paid order as shipped?" : "Confirm this shipped sale as delivered?")) return
    try {
      if (action === "ship") await markOrderShipped(order._id)
      else await markSaleDelivered(order._id)
      setRevision((value) => value + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update this order.")
    }
  }

  return (
    <>
      <DashboardHeading eyebrow="Seller workspace" title="Sales and shipments" description="Review buyer details, order status, paid amount, and transaction history." />
      {loading && <DashboardLoading label="Loading seller sales" />}
      {!loading && error && <DashboardError message={error} onRetry={() => setRevision((value) => value + 1)} />}
      {!loading && !error && (
        <div className="space-y-5">
          <DashboardPanel title="Sales orders">
            {orders.length === 0 ? <DashboardEmpty title="No sales yet" description="Orders placed for your listings will appear here." /> : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead className="text-xs text-slate-500 dark:text-slate-400"><tr><th className="pb-3 pr-3 font-medium">Listing / buyer</th><th className="pb-3 pr-3 font-medium">Amount</th><th className="pb-3 pr-3 font-medium">Payment</th><th className="pb-3 pr-3 font-medium">Order</th><th className="pb-3 font-medium">Action</th></tr></thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                    {orders.map((order) => (
                      <tr key={order._id}>
                        <td className="py-3 pr-3"><p className="font-semibold">{order.listing?.title ?? "Listing unavailable"}</p><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{order.buyer?.name ?? "Buyer unavailable"}{order.buyer?.email ? ` · ${order.buyer.email}` : ""}</p></td>
                        <td className="py-3 pr-3 whitespace-nowrap">{formatDashboardPrice(order.amount)}</td>
                        <td className="py-3 pr-3"><StatusBadge status={order.paymentStatus} /></td>
                        <td className="py-3 pr-3"><StatusBadge status={order.status} /></td>
                        <td className="py-3">
                          {order.paymentStatus === "paid" && order.status === "confirmed" && <button type="button" onClick={() => updateOrder(order, "ship")} className="text-xs font-semibold text-violet-700 underline dark:text-violet-300">Mark shipped</button>}
                          {order.paymentStatus === "paid" && order.status === "shipped" && <button type="button" onClick={() => updateOrder(order, "deliver")} className="text-xs font-semibold text-emerald-700 underline dark:text-emerald-300">Mark delivered</button>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </DashboardPanel>
          <DashboardPanel title="Payment history" description="Transactions associated with orders for your seller account.">
            {payments.length === 0 ? <DashboardEmpty title="No payment records" description="Payment records will appear here after a customer completes checkout." /> : (
              <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm">
                <thead className="text-xs text-slate-500 dark:text-slate-400"><tr><th className="pb-3 pr-3 font-medium">Transaction</th><th className="pb-3 pr-3 font-medium">Order</th><th className="pb-3 pr-3 font-medium">Amount</th><th className="pb-3 pr-3 font-medium">Method</th><th className="pb-3 font-medium">Status</th></tr></thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">{payments.map((payment) => <tr key={payment._id}><td className="py-3 pr-3 font-mono text-xs">{payment.transactionId}</td><td className="py-3 pr-3 font-mono text-xs">{payment.orderId}</td><td className="py-3 pr-3">{formatDashboardPrice(payment.amount)}</td><td className="py-3 pr-3 uppercase">{payment.method}</td><td className="py-3"><StatusBadge status={payment.status} /></td></tr>)}</tbody>
              </table></div>
            )}
          </DashboardPanel>
        </div>
      )}
    </>
  )
}
