"use client"

import { useFeedbackState } from "@/components/feedback-toasts"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import {
  ArrowRight,
  Banknote,
  Boxes,
  ClipboardList,
  Package,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react"
import {
  getAdminAnalytics,
  getBuyerAnalytics,
  getSellerAnalytics,
  type AdminAnalytics,
  type BuyerAnalytics,
  type SellerAnalytics,
} from "@/lib/dashboard-api"
import {
  DashboardChart,
  DashboardEmpty,
  DashboardError,
  DashboardHeading,
  DashboardLoading,
  DashboardPanel,
  formatDashboardPrice,
  StatCard,
  StatusBadge,
} from "./dashboard-ui"

function monthLabel(value: string) {
  const date = new Date(`${value}-01T00:00:00`)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en", { month: "short", year: "2-digit" }).format(date)
}

export function BuyerOverviewPage() {
  const [analytics, setAnalytics] = useState<BuyerAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useFeedbackState("error")
  const [revision, setRevision] = useState(0)

  const load = useCallback(() => {
    Promise.resolve()
      .then(() => {
        setLoading(true)
        setError(null)
        return getBuyerAnalytics()
      })
      .then(({ analytics: result }) => setAnalytics(result))
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load buyer statistics."))
      .finally(() => setLoading(false))
  }, [setError])

  useEffect(() => load(), [load, revision])

  return (
    <>
      <DashboardHeading
        eyebrow="Buyer dashboard"
        title="Your marketplace activity"
        description="Track your orders, spending, saved items, and reviews."
      />
      {loading && <DashboardLoading label="Loading buyer dashboard" />}
      {!loading && error && <DashboardError message={error} onRetry={() => setRevision((value) => value + 1)} />}
      {!loading && !error && analytics && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Orders placed" value={String(analytics.totalOrders)} detail="All orders associated with your account" icon={<ShoppingBag className="size-5" />} />
            <StatCard label="Amount spent" value={formatDashboardPrice(analytics.amountSpent)} detail="Paid orders, excluding unpaid or failed payments" icon={<Banknote className="size-5" />} />
            <StatCard label="Wishlist items" value={String(analytics.wishlistCount)} detail="Saved listings on your account" icon={<Boxes className="size-5" />} />
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <DashboardChart
              title="Order activity"
              description="Orders placed in the last six months"
              points={analytics.monthlyOrders.map((item) => ({ label: monthLabel(item.month), value: item.orders }))}
              valueLabel="Orders"
            />
            <DashboardChart
              title="Paid order activity"
              description="Paid order value by month"
              points={analytics.monthlyOrders.map((item) => ({ label: monthLabel(item.month), value: item.revenue }))}
              valueLabel="Revenue"
              formatValue={formatDashboardPrice}
            />
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <DashboardPanel
              title="Recent orders"
              action={<Link href="/dashboard/user/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 dark:text-violet-300">View all <ArrowRight className="size-3.5" /></Link>}
            >
              {analytics.recentOrders.length === 0 ? (
                <DashboardEmpty title="No orders yet" description="Your marketplace purchases will appear here." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead className="text-xs text-slate-500 dark:text-slate-400">
                      <tr><th className="pb-3 pr-3 font-medium">Listing</th><th className="pb-3 pr-3 font-medium">Amount</th><th className="pb-3 pr-3 font-medium">Status</th><th className="pb-3 font-medium">Payment</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                      {analytics.recentOrders.map((order) => (
                        <tr key={order._id}>
                          <td className="py-3 pr-3">
                            <Link href={`/dashboard/user/orders/${order._id}`} className="font-medium text-violet-800 hover:underline dark:text-violet-200">
                              {order.listing?.title ?? `Order ${order._id.slice(-6)}`}
                            </Link>
                          </td>
                          <td className="py-3 pr-3 whitespace-nowrap">{formatDashboardPrice(order.amount)}</td>
                          <td className="py-3 pr-3"><StatusBadge status={order.status} /></td>
                          <td className="py-3"><StatusBadge status={order.paymentStatus} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </DashboardPanel>
            <DashboardPanel
              title="Recent reviews"
              action={<Link href="/dashboard/user/reviews" className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 dark:text-violet-300">View all <ArrowRight className="size-3.5" /></Link>}
            >
              {analytics.recentReviews.length === 0 ? (
                <DashboardEmpty title="No reviews yet" description="Reviews you leave after completed orders will appear here." />
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-white/10">
                  {analytics.recentReviews.map((review) => (
                    <li key={review._id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-medium">{review.listing?.title ?? "Marketplace listing"}</p>
                        <span className="text-sm font-semibold text-amber-600 dark:text-amber-300">{review.rating}/5</span>
                      </div>
                      <p className="mt-1 text-sm leading-5 text-slate-600 dark:text-slate-400">{review.comment}</p>
                    </li>
                  ))}
                </ul>
              )}
            </DashboardPanel>
          </div>
        </div>
      )}
    </>
  )
}

export function SellerOverviewPage() {
  const [analytics, setAnalytics] = useState<SellerAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useFeedbackState("error")
  const [revision, setRevision] = useState(0)

  const load = useCallback(() => {
    Promise.resolve()
      .then(() => {
        setLoading(true)
        setError(null)
        return getSellerAnalytics()
      })
      .then(({ analytics: result }) => setAnalytics(result))
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load seller statistics."))
      .finally(() => setLoading(false))
  }, [setError])

  useEffect(() => load(), [load, revision])

  return (
    <>
      <DashboardHeading
        eyebrow="Seller dashboard"
        title="Your shop at a glance"
        description="Monitor listing activity, sales, and orders that need attention."
        action={<Link href="/dashboard/seller/listings/create" className="rounded-xl bg-violet-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700">Create listing</Link>}
      />
      {loading && <DashboardLoading label="Loading seller dashboard" />}
      {!loading && error && <DashboardError message={error} onRetry={() => setRevision((value) => value + 1)} />}
      {!loading && !error && analytics && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Active listings" value={String(analytics.listings.active)} detail="Approved and active listings" icon={<Package className="size-5" />} />
            <StatCard label="Pending listings" value={String(analytics.listings.pending)} detail="Waiting for administrator review" icon={<Boxes className="size-5" />} />
            <StatCard label="Sold listings" value={String(analytics.listings.sold)} detail="Listings with completed purchases" icon={<Package className="size-5" />} />
            <StatCard label="Orders received" value={String(analytics.totalOrders)} detail="Orders associated with your listings" icon={<ClipboardList className="size-5" />} />
            <StatCard label="Sales revenue" value={formatDashboardPrice(analytics.revenue)} detail="Revenue from paid orders" icon={<Banknote className="size-5" />} />
            <StatCard label="Pending shipments" value={String(analytics.pendingShipments)} detail="Paid confirmed orders awaiting shipment" icon={<ClipboardList className="size-5" />} />
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <DashboardChart
              title="Sales revenue"
              description="Paid sales by order month"
              points={analytics.monthlyRevenue.map((item) => ({ label: monthLabel(item.month), value: item.revenue }))}
              valueLabel="Revenue"
              formatValue={formatDashboardPrice}
            />
            <DashboardChart
              title="Listing activity"
              description="Listings created in the last six months"
              points={analytics.monthlyListings.map((item) => ({ label: monthLabel(item.month), value: item.count }))}
              valueLabel="Listings"
            />
          </div>
          <DashboardPanel title="Recent orders" action={<Link href="/dashboard/seller/sales" className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 dark:text-violet-300">View sales <ArrowRight className="size-3.5" /></Link>}>
            {analytics.recentOrders.length === 0 ? (
              <DashboardEmpty title="No sales yet" description="Orders for your listings will appear here after customers complete checkout." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead className="text-xs text-slate-500 dark:text-slate-400">
                    <tr><th className="pb-3 pr-3 font-medium">Listing / buyer</th><th className="pb-3 pr-3 font-medium">Amount</th><th className="pb-3 pr-3 font-medium">Order</th><th className="pb-3 font-medium">Payment</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                    {analytics.recentOrders.map((order) => (
                      <tr key={order._id}>
                        <td className="py-3 pr-3">
                          <p className="font-medium">{order.listing?.title ?? `Order ${order._id.slice(-6)}`}</p>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{order.buyer?.name ?? "Buyer information unavailable"}</p>
                        </td>
                        <td className="py-3 pr-3 whitespace-nowrap">{formatDashboardPrice(order.amount)}</td>
                        <td className="py-3 pr-3"><StatusBadge status={order.status} /></td>
                        <td className="py-3"><StatusBadge status={order.paymentStatus} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </DashboardPanel>
        </div>
      )}
    </>
  )
}

export function AdminOverviewPage() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useFeedbackState("error")
  const [revision, setRevision] = useState(0)

  const load = useCallback(() => {
    Promise.resolve()
      .then(() => {
        setLoading(true)
        setError(null)
        return getAdminAnalytics()
      })
      .then(({ analytics: result }) => setAnalytics(result))
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load platform statistics."))
      .finally(() => setLoading(false))
  }, [setError])

  useEffect(() => load(), [load, revision])

  return (
    <>
      <DashboardHeading
        eyebrow="Platform administration"
        title="Marketplace overview"
        description="Platform-wide totals and trends are calculated from the marketplace database."
      />
      {loading && <DashboardLoading label="Loading platform statistics" />}
      {!loading && error && <DashboardError message={error} onRetry={() => setRevision((value) => value + 1)} />}
      {!loading && !error && analytics && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Users" value={String(analytics.totalUsers)} icon={<Users className="size-5" />} />
            <StatCard label="Sellers" value={String(analytics.totalSellers)} detail={`${analytics.pendingSellers} pending · ${analytics.approvedSellers} approved`} icon={<Store className="size-5" />} />
            <StatCard label="Listings" value={String(analytics.totalListings)} detail={`${analytics.listingStatuses.active} active · ${analytics.listingStatuses.pending} pending · ${analytics.listingStatuses.sold} sold · ${analytics.listingStatuses.rejected} rejected`} icon={<Package className="size-5" />} />
            <StatCard label="Orders" value={String(analytics.totalOrders)} detail="All marketplace orders" icon={<ClipboardList className="size-5" />} />
            <StatCard label="Revenue" value={formatDashboardPrice(analytics.totalRevenue)} detail="Paid orders" icon={<Banknote className="size-5" />} />
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <DashboardChart title="Monthly listings" description="Listings created in the last six months" points={analytics.monthlyListings.map((item) => ({ label: monthLabel(item.month), value: item.count }))} valueLabel="Listings" />
            <DashboardChart title="Monthly orders" description="Orders created in the last six months" points={analytics.monthlyOrders.map((item) => ({ label: monthLabel(item.month), value: item.count }))} valueLabel="Orders" />
            <DashboardChart title="Monthly revenue" description="Paid order value by month" points={analytics.monthlyRevenue.map((item) => ({ label: monthLabel(item.month), value: item.revenue }))} valueLabel="Revenue" formatValue={formatDashboardPrice} />
            {(["pending", "approved", "rejected"] as const).map((status) => (
              <DashboardChart
                key={status}
                title={`${status[0].toUpperCase()}${status.slice(1)} seller applications`}
                description="Application outcomes by submission month"
                points={analytics.sellerApplications.monthlyStatuses
                  .filter((item) => item.status === status)
                  .map((item) => ({ label: monthLabel(item.month), value: item.count }))}
                valueLabel="Applications"
              />
            ))}
            <DashboardPanel title="Seller applications" description={`${analytics.sellerApplications.pending} pending applications require review`}>
              {analytics.sellerApplications.statusCounts.length === 0 ? (
                <DashboardEmpty title="No applications yet" description="Seller application counts will appear here when members apply." />
              ) : (
                <div className="space-y-3">
                  {analytics.sellerApplications.statusCounts.map(({ _id, count }) => (
                    <div key={_id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 dark:bg-white/5">
                      <span className="capitalize text-sm font-medium">{_id}</span>
                      <span className="text-sm font-semibold">{count}</span>
                    </div>
                  ))}
                </div>
              )}
            </DashboardPanel>
          </div>
          <DashboardPanel title="Popular categories" description="Approved and active listings by category">
            {analytics.popularCategories.length === 0 ? (
              <DashboardEmpty title="No category activity yet" description="Category counts appear when approved listings are available." />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {analytics.popularCategories.map((category) => (
                  <div key={category.categoryId} className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 dark:border-white/10">
                    <span className="truncate pr-3 text-sm font-medium">{category.name ?? "Category unavailable"}</span>
                    <span className="shrink-0 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-800 dark:bg-violet-400/10 dark:text-violet-200">{category.count}</span>
                  </div>
                ))}
              </div>
            )}
          </DashboardPanel>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Link href="/dashboard/admin/users" className="rounded-xl border border-slate-200 bg-white p-4 text-sm font-semibold hover:border-violet-300 dark:border-white/10 dark:bg-[#100c16]"><Users className="mb-2 size-5 text-violet-600" />Manage users</Link>
            <Link href="/dashboard/admin/sellers" className="rounded-xl border border-slate-200 bg-white p-4 text-sm font-semibold hover:border-violet-300 dark:border-white/10 dark:bg-[#100c16]"><Store className="mb-2 size-5 text-violet-600" />Review sellers</Link>
            <Link href="/dashboard/admin/listings" className="rounded-xl border border-slate-200 bg-white p-4 text-sm font-semibold hover:border-violet-300 dark:border-white/10 dark:bg-[#100c16]"><Package className="mb-2 size-5 text-violet-600" />Moderate listings</Link>
            <Link href="/dashboard/admin/orders" className="rounded-xl border border-slate-200 bg-white p-4 text-sm font-semibold hover:border-violet-300 dark:border-white/10 dark:bg-[#100c16]"><ClipboardList className="mb-2 size-5 text-violet-600" />Review orders</Link>
          </div>
        </div>
      )}
    </>
  )
}
