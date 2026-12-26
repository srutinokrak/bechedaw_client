"use client"

import { useFeedbackState } from "@/components/feedback-toasts"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, CheckCircle2, CreditCard, MapPin, PackageCheck, Printer, ShoppingBag, Star, Truck } from "lucide-react"
import {
  applyToSell,
  cancelOrder,
  getBuyerOrders,
  getBuyerReviews,
  getDashboardUser,
  getMyPayments,
  getOrder,
  getSellerApplication,
  getUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  markOrderDelivered,
  submitReview,
  updateDashboardUser,
  type DashboardOrder,
  type DashboardPayment,
  type DashboardReview,
  type DashboardUser,
  type Notification,
  type SellerApplication,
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

function formatDate(value: string | undefined): string {
  if (!value) return "Date unavailable"
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "Date unavailable" : new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date)
}

export function BuyerOrdersPage({ basePath = "/dashboard/user/orders" }: { basePath?: string }) {
  const [orders, setOrders] = useState<DashboardOrder[]>([])
  const [payments, setPayments] = useState<DashboardPayment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useFeedbackState("error")
  const [message, setMessage] = useFeedbackState("success")
  const [revision, setRevision] = useState(0)

  const load = useCallback(() => {
    Promise.resolve()
      .then(() => {
        setLoading(true)
        setError(null)
        return Promise.all([getBuyerOrders(), getMyPayments()])
      })
      .then(([{ orders: result }, { payments: history }]) => {
        setOrders(result)
        setPayments(history.filter((payment) => result.some((order) => order._id === payment.orderId)))
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load orders."))
      .finally(() => setLoading(false))
  }, [setError])
  useEffect(() => load(), [load, revision])

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("payment") !== "success") return
    let active = true
    let attempts = 0
    const timer = window.setInterval(async () => {
      if (++attempts > 6) {
        window.clearInterval(timer)
        return
      }
      try {
        const [{ orders: current }, { payments: history }] = await Promise.all([
          getBuyerOrders(), getMyPayments(),
        ])
        if (!active) return
        setOrders(current)
        setPayments(history.filter((payment) => current.some((order) => order._id === payment.orderId)))
        if (!current.some((order) => order.paymentStatus === "unpaid" && order.status === "pending")) {
          window.clearInterval(timer)
        }
      } catch {
        // The normal dashboard request reports errors; a later poll can retry.
      }
    }, 5000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [])

  async function handleCancel(order: DashboardOrder) {
    if (!window.confirm("Cancel this unpaid order?")) return
    try {
      await cancelOrder(order._id)
      setMessage("Order cancelled.")
      setRevision((value) => value + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not cancel this order.")
    }
  }

  async function handleDelivered(order: DashboardOrder) {
    if (!window.confirm("Confirm that you received this order?")) return
    try {
      await markOrderDelivered(order._id)
      setMessage("Order marked as delivered.")
      setRevision((value) => value + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update this order.")
    }
  }

  return (
    <>
      <DashboardHeading eyebrow="Purchases" title="My orders" description="Review order, payment, and delivery status for your purchases." />
      {message && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-200">{message}</p>}
      {loading && <DashboardLoading label="Loading your orders" />}
      {!loading && error && <DashboardError message={error} onRetry={() => setRevision((value) => value + 1)} />}
      {!loading && !error && orders.length === 0 && <DashboardEmpty title="No orders yet" description="When you place an order, its payment and delivery status will be shown here." />}
      {!loading && !error && orders.length > 0 && (
        <div className="space-y-5">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#100c16]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[790px] text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-500 dark:bg-white/5 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Order / listing</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Payment</th>
                    <th className="px-5 py-3">Order status</th>
                    <th className="px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td className="px-5 py-4">
                        <Link href={`${basePath}/${order._id}`} className="font-semibold text-violet-800 hover:underline dark:text-violet-200">
                          {order.listing?.title ?? `Order ${order._id.slice(-8)}`}
                        </Link>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">ID {order._id}</p>
                      </td>
                      <td className="px-5 py-4 font-medium whitespace-nowrap">{formatDashboardPrice(order.amount)}</td>
                      <td className="px-5 py-4"><StatusBadge status={order.paymentStatus} /></td>
                      <td className="px-5 py-4"><StatusBadge status={order.status} /></td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          <Link href={`${basePath}/${order._id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 dark:text-violet-300">Details <ArrowRight className="size-3" /></Link>
                          {order.status === "pending" && order.paymentStatus !== "paid" && (
                            <button type="button" onClick={() => handleCancel(order)} className="text-xs font-semibold text-red-700 underline underline-offset-2 dark:text-red-300">Cancel</button>
                          )}
                          {order.status === "shipped" && order.paymentStatus === "paid" && (
                            <button type="button" onClick={() => handleDelivered(order)} className="text-xs font-semibold text-emerald-700 underline underline-offset-2 dark:text-emerald-300">Mark delivered</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <DashboardPanel title="Payment history" description="Recorded payment transactions associated with your orders.">
            {payments.length === 0 ? <DashboardEmpty title="No payment records" description="Your transaction records will appear here after checkout." /> : (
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

export function BuyerOrderDetailPage({ orderId, basePath = "/dashboard/user/orders" }: { orderId: string; basePath?: string }) {
  const [order, setOrder] = useState<DashboardOrder | null>(null)
  const [reviewed, setReviewed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useFeedbackState("error")
  const [revision, setRevision] = useState(0)
  const [rating, setRating] = useState("5")
  const [comment, setComment] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useFeedbackState("success")

  const load = useCallback(() => {
    Promise.resolve()
      .then(() => {
        setLoading(true)
        setError(null)
        return Promise.all([getOrder(orderId), getBuyerReviews()])
      })
      .then(([{ order: result }, { reviews }]) => {
        setOrder(result)
        setReviewed(reviews.some((review) => review.orderId === orderId))
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load this order."))
      .finally(() => setLoading(false))
  }, [orderId, setError])
  useEffect(() => load(), [load, revision])

  async function handleSubmitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!order) return
    setSubmitting(true)
    setError(null)
    setMessage(null)
    try {
      await submitReview({ orderId: order._id, rating: Number(rating), comment: comment.trim() })
      setReviewed(true)
      setMessage("Your review was submitted.")
      setComment("")
      setRevision((value) => value + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not submit your review.")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelivered() {
    if (!order || !window.confirm("Confirm that you received this order?")) return
    try {
      await markOrderDelivered(order._id)
      setMessage("Order marked as delivered.")
      setRevision((value) => value + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update this order.")
    }
  }

  function downloadReceipt() {
    if (!order || order.paymentStatus !== "paid") return
    const receipt = [
      "Bechedaw.com — Order receipt",
      `Order: ${order._id}`,
      `Date: ${formatDate(order.createdAt)}`,
      `Listing: ${order.listing?.title ?? order.listingId}`,
      `Seller: ${order.seller?.businessName || order.seller?.name || order.sellerId}`,
      `Amount: ${formatDashboardPrice(order.amount)}`,
      "Payment status: Paid",
      `Order status: ${order.status}`,
    ].join("\n")
    const url = URL.createObjectURL(new Blob([receipt], { type: "text/plain;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = `bechedaw-receipt-${order._id}.txt`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <>
      <DashboardHeading eyebrow="Order details" title={order?.listing?.title ?? "Order"} description="Check the payment, delivery timeline, and review options for this order." action={<Link href={basePath} className="text-sm font-semibold text-violet-700 dark:text-violet-300">Back to orders</Link>} />
      {loading && <DashboardLoading label="Loading order details" />}
      {!loading && error && !order && <DashboardError message={error} onRetry={() => setRevision((value) => value + 1)} />}
      {!loading && order && (
        <div className="space-y-5">
          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-200">{error}</p>}
          {message && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-200">{message}</p>}
          <div className="grid gap-5 xl:grid-cols-[1.3fr_0.7fr]">
            <DashboardPanel title="Order summary" description={`Order ID ${order._id}`}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-white/5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Listing</p>
                  <p className="mt-1 font-semibold">{order.listing?.title ?? "Listing details unavailable"}</p>
                  {order.listing?.description && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{order.listing.description}</p>}
                  {order.listing?.condition && <p className="mt-1 text-xs text-slate-500">{order.listing.condition}</p>}
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{formatDashboardPrice(order.amount)}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-white/5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Seller</p>
                  <p className="mt-1 font-semibold">{order.seller?.businessName || order.seller?.name || "Seller details unavailable"}</p>
                  {order.seller?.email && <p className="mt-1 break-all text-xs text-slate-500 dark:text-slate-400">{order.seller.email}</p>}
                </div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-white/5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Shipping address</p>
                  <p className="mt-1 flex items-start gap-2 text-sm"><MapPin className="mt-0.5 size-4 shrink-0 text-violet-600" />{order.shippingAddress}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-white/5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Payment and order status</p>
                  <div className="mt-2 flex flex-wrap gap-2"><StatusBadge status={order.paymentStatus} /><StatusBadge status={order.status} /></div>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Placed {formatDate(order.createdAt)}</p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {order.status === "shipped" && order.paymentStatus === "paid" && (
                  <button type="button" onClick={handleDelivered} className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600"><PackageCheck className="size-4" />Mark as delivered</button>
                )}
                {order.paymentStatus === "paid" && (
                  <button type="button" onClick={downloadReceipt} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold dark:border-white/10">Download receipt</button>
                )}
                {order.paymentStatus === "paid" && (
                  <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5"><Printer className="size-4" />Print / save receipt</button>
                )}
                {order.status === "delivered" && order.paymentStatus === "paid" && !reviewed && (
                  <a href="#leave-review" className="rounded-xl bg-violet-800 px-4 py-2.5 text-sm font-semibold text-white">Leave a review</a>
                )}
              </div>
            </DashboardPanel>
            <DashboardPanel title="Order timeline" description="Status is based on the current order record.">
              {order.status === "cancelled" || order.status === "refunded" ? (
                <div className="rounded-xl bg-red-50 p-4 text-sm dark:bg-red-400/10">
                  <StatusBadge status={order.status} />
                  <p className="mt-3 text-slate-600 dark:text-slate-300">This order was last updated {formatDate(order.updatedAt)}.</p>
                </div>
              ) : (
                <ol className="space-y-4">
                  {[
                    { status: "pending", label: "Order placed", icon: <ShoppingBag className="size-4" /> },
                    { status: "confirmed", label: "Payment confirmed", icon: <CreditCard className="size-4" /> },
                    { status: "shipped", label: "Shipped by seller", icon: <Truck className="size-4" /> },
                    { status: "delivered", label: "Delivered", icon: <CheckCircle2 className="size-4" /> },
                  ].map((step, index) => {
                    const stages = ["pending", "confirmed", "shipped", "delivered"]
                    const current = stages.indexOf(order.status)
                    const done = current >= index
                    return (
                      <li key={step.status} className="flex items-start gap-3">
                        <span className={`grid size-8 shrink-0 place-items-center rounded-full ${done ? "bg-violet-100 text-violet-800 dark:bg-violet-400/15 dark:text-violet-200" : "bg-slate-100 text-slate-400 dark:bg-white/5"}`}>{step.icon}</span>
                        <div className="pt-1">
                          <p className={`text-sm font-medium ${done ? "text-slate-900 dark:text-white" : "text-slate-400"}`}>{step.label}</p>
                          {index === 0 && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{formatDate(order.createdAt)}</p>}
                          {index === current && index > 0 && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Current status · updated {formatDate(order.updatedAt)}</p>}
                        </div>
                      </li>
                    )
                  })}
                </ol>
              )}
            </DashboardPanel>
          </div>
          {order.status === "delivered" && order.paymentStatus === "paid" && !reviewed && (
            <div id="leave-review" className="scroll-mt-24">
            <DashboardPanel title="Leave a review" description="Delivered paid orders can be reviewed once. The server prevents duplicate reviews.">
              <form onSubmit={handleSubmitReview} className="grid gap-4 sm:grid-cols-[180px_1fr_auto] sm:items-end">
                <label className="text-sm font-medium">Rating
                  <select value={rating} onChange={(event) => setRating(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#0d0a12]">
                    {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} / 5</option>)}
                  </select>
                </label>
                <label className="text-sm font-medium">Your review
                  <textarea required minLength={2} maxLength={2000} value={comment} onChange={(event) => setComment(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-[#0d0a12]" placeholder="Share your experience" />
                </label>
                <button disabled={submitting} className="h-11 rounded-xl bg-violet-800 px-4 text-sm font-semibold text-white disabled:opacity-50">{submitting ? "Submitting…" : "Submit review"}</button>
              </form>
            </DashboardPanel>
            </div>
          )}
          {reviewed && <p role="status" className="text-sm text-slate-500">You have already reviewed this order.</p>}
        </div>
      )}
    </>
  )
}

export function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<DashboardReview[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useFeedbackState("error")
  const [revision, setRevision] = useState(0)
  const load = useCallback(() => {
    Promise.resolve()
      .then(() => {
        setLoading(true)
        setError(null)
        return getBuyerReviews()
      })
      .then(({ reviews: result }) => setReviews(result))
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load your reviews."))
      .finally(() => setLoading(false))
  }, [setError])
  useEffect(() => load(), [load, revision])
  return (
    <>
      <DashboardHeading eyebrow="Buyer dashboard" title="My reviews" description="Reviews submitted for delivered orders." />
      {loading && <DashboardLoading label="Loading your reviews" />}
      {!loading && error && <DashboardError message={error} onRetry={() => setRevision((value) => value + 1)} />}
      {!loading && !error && reviews.length === 0 && <DashboardEmpty title="No reviews submitted" description="After an order is delivered, you can leave one review from its details page." />}
      {!loading && !error && reviews.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-2">
          {reviews.map((review) => (
            <article key={review._id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#100c16]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{review.listing?.title ?? "Marketplace listing"}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">For {review.seller?.name ?? "seller"} · {formatDate(review.createdAt)}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-400/10 dark:text-amber-200"><Star className="size-3 fill-current" />{review.rating}/5</span>
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">{review.comment}</p>
              <p className="mt-4 text-xs text-slate-400">Order {review.orderId}</p>
            </article>
          ))}
        </div>
      )}
    </>
  )
}

export function BuyerProfilePage({ seller = false }: { seller?: boolean }) {
  const [user, setUser] = useState<DashboardUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useFeedbackState("error")
  const [message, setMessage] = useFeedbackState("success")
  const [revision, setRevision] = useState(0)

  const load = useCallback(() => {
    Promise.resolve()
      .then(() => {
        setLoading(true)
        setError(null)
        return getDashboardUser()
      })
      .then(({ user: result }) => setUser(result))
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load your profile."))
      .finally(() => setLoading(false))
  }, [setError])
  useEffect(() => load(), [load, revision])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const input: Record<string, string> = {}
    for (const key of ["name", "profileImage", "phone", "address", "businessName", "businessDescription"]) {
      const value = formData.get(key)
      if (typeof value === "string") input[key] = value.trim()
    }
    setSaving(true)
    setError(null)
    setMessage(null)
    try {
      await updateDashboardUser(input)
      setMessage("Profile updated.")
      setRevision((value) => value + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update your profile.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <DashboardHeading eyebrow={seller ? "Seller settings" : "Account settings"} title={seller ? "Business profile" : "Profile settings"} description="Update the profile details associated with your Bechedaw account." />
      {loading && <DashboardLoading label="Loading profile" />}
      {!loading && error && !user && <DashboardError message={error} onRetry={() => setRevision((value) => value + 1)} />}
      {!loading && user && (
        <DashboardPanel title="Profile information">
          {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-400/10 dark:text-red-200">{error}</p>}
          {message && <p role="status" className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-200">{message}</p>}
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium">Full name
              <input required name="name" defaultValue={user.name} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#0d0a12]" />
            </label>
            <label className="text-sm font-medium">Email address
              <input value={user.email} disabled className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-500 dark:border-white/10 dark:bg-white/5" />
            </label>
            {seller && <>
              <label className="text-sm font-medium">Business name
                <input required name="businessName" defaultValue={user.businessName ?? ""} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#0d0a12]" />
              </label>
              <label className="text-sm font-medium md:col-span-2">Business description
                <textarea required name="businessDescription" defaultValue={user.businessDescription ?? ""} rows={3} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-[#0d0a12]" />
              </label>
            </>}
            <label className="text-sm font-medium">Profile image URL
              <input type="url" name="profileImage" defaultValue={user.profileImage ?? ""} placeholder="https://…" className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#0d0a12]" />
            </label>
            <label className="text-sm font-medium">Phone
              <input name="phone" type="tel" defaultValue={user.phone ?? ""} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#0d0a12]" />
            </label>
            <label className="text-sm font-medium md:col-span-2">Address
              <textarea name="address" defaultValue={user.address ?? ""} rows={3} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-[#0d0a12]" />
            </label>
            <div className="md:col-span-2">
              <button disabled={saving} className="rounded-xl bg-violet-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50">{saving ? "Saving…" : "Save profile"}</button>
            </div>
          </form>
        </DashboardPanel>
      )}
    </>
  )
}

export function BecomeSellerPage() {
  const router = useRouter()
  const [user, setUser] = useState<DashboardUser | null>(null)
  const [application, setApplication] = useState<SellerApplication | null>(null)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useFeedbackState("error")
  const [message, setMessage] = useFeedbackState("success")
  const [revision, setRevision] = useState(0)

  const load = useCallback(() => {
    Promise.resolve()
      .then(() => {
        setLoading(true)
        setError(null)
        return Promise.all([getDashboardUser(), getSellerApplication(), getUserNotifications()])
      })
      .then(([{ user: currentUser }, { application: currentApplication }, { notifications: currentNotifications }]) => {
        setUser(currentUser)
        setApplication(currentApplication)
        setNotifications(currentNotifications)
        if (currentUser.role === "seller" && currentUser.sellerStatus === "approved") {
          router.replace("/dashboard/seller")
        }
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load seller application status."))
      .finally(() => setLoading(false))
  }, [router, setError])
  useEffect(() => load(), [load, revision])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const input = {
      businessName: String(formData.get("businessName") ?? "").trim(),
      businessDescription: String(formData.get("businessDescription") ?? "").trim(),
      nidOrDocument: String(formData.get("nidOrDocument") ?? "").trim(),
    }
    setSaving(true)
    setError(null)
    setMessage(null)
    try {
      await applyToSell(input)
      setMessage("Your seller application was submitted for review.")
      setRevision((value) => value + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not submit your application.")
    } finally {
      setSaving(false)
    }
  }

  async function handleMarkRead(id: string) {
    try {
      await markNotificationRead(id)
      setNotifications((current) => current.map((item) => item._id === id ? { ...item, isRead: true } : item))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not mark notification as read.")
    }
  }

  async function handleMarkAllRead() {
    try {
      await markAllNotificationsRead()
      setNotifications((current) => current.map((item) => ({ ...item, isRead: true })))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not mark all notifications as read.")
    }
  }

  return (
    <>
      <DashboardHeading eyebrow="Seller application" title="Become a seller" description="Apply to sell on Bechedaw. An administrator must review your application before you can create listings." />
      {loading && <DashboardLoading label="Loading seller application" />}
      {!loading && error && !user && <DashboardError message={error} onRetry={() => setRevision((value) => value + 1)} />}
      {!loading && user && (
        <div className="max-w-3xl space-y-5">
          {notifications.length > 0 && (
            <DashboardPanel title="Notifications">
              {notifications.map((notification) => (
                <div key={notification._id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 mb-3 dark:border-white/10 dark:bg-white/5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{notification.title}</p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-5">{notification.message}</p>
                      <p className="mt-2 text-[10px] text-slate-400">{new Date(notification.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                    </div>
                    {!notification.isRead && <button
                      type="button"
                      onClick={() => handleMarkRead(notification._id)}
                      className="text-xs font-medium text-violet-700 underline underline-offset-4 dark:text-violet-300 hover:text-violet-900 dark:hover:text-violet-200"
                    >
                      Mark read
                    </button>}
                  </div>
                </div>
              ))}
              {notifications.some((notification) => !notification.isRead) && (
                <button type="button" onClick={handleMarkAllRead} className="w-fit text-xs font-medium text-violet-700 underline underline-offset-4 dark:text-violet-300 hover:text-violet-900 dark:hover:text-violet-200">
                  Mark all read
                </button>
              )}
            </DashboardPanel>
          )}
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-400/10 dark:text-red-200">{error}</p>}
          {message && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-200">{message}</p>}
          {user.role === "seller" ? (
            <DashboardPanel title="Seller status">
              <StatusBadge status={user.sellerStatus ?? "pending"} />
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {user.sellerStatus === "approved"
                  ? "Your seller account is approved."
                  : "Your seller account is not approved yet. Seller tools remain unavailable until approval."}
              </p>
              {application?.rejectionReason && <p className="mt-3 text-sm text-red-700 dark:text-red-300">Review note: {application.rejectionReason}</p>}
            </DashboardPanel>
          ) : application ? (
            <DashboardPanel title="Application status">
              <StatusBadge status={application.status} />
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Submitted {formatDate(application.createdAt)}</p>
              {application.rejectionReason && <p className="mt-2 text-sm text-red-700 dark:text-red-300">Review note: {application.rejectionReason}</p>}
            </DashboardPanel>
          ) : (
            <DashboardPanel title="Seller application">
              <form onSubmit={handleSubmit} className="grid gap-4">
                <label className="text-sm font-medium">Business name
                  <input required name="businessName" minLength={2} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#0d0a12]" />
                </label>
                <label className="text-sm font-medium">Business description
                  <textarea required name="businessDescription" minLength={10} rows={4} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-[#0d0a12]" />
                </label>
                <label className="text-sm font-medium">NID or document reference
                  <input required name="nidOrDocument" minLength={3} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#0d0a12]" />
                  <span className="mt-1 block text-xs font-normal text-slate-500 dark:text-slate-400">Provide the document reference accepted by the current application API.</span>
                </label>
                <button disabled={saving} className="w-fit rounded-xl bg-violet-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50">{saving ? "Submitting…" : "Submit application"}</button>
              </form>
            </DashboardPanel>
          )}
        </div>
      )}
    </>
  )
}
