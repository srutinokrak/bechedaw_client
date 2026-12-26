"use client"

import { useFeedbackState } from "@/components/feedback-toasts"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import {
  deleteAdminReview,
  deleteCategory,
  getAdminCategories,
  getAdminAnalytics,
  getAdminListings,
  getAdminOrders,
  getAdminPayments,
  getAdminReviews,
  getAdminUsers,
  getSellerApplications,
  promoteUserToSeller,
  refundOrder,
  removeAdminListing,
  reviewSellerAccount,
  reviewListing,
  reviewSellerApplication,
  saveCategory,
  setListingFeatured,
  setUserBanned,
  type DashboardCategory,
  type DashboardListing,
  type DashboardOrder,
  type DashboardReview,
  type DashboardUser,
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

function useRevisionLoader<T>(
  loadData: () => Promise<T>,
  fallback: string,
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useFeedbackState("error")
  const [revision, setRevision] = useState(0)
  const load = useCallback(() => {
    Promise.resolve()
      .then(() => {
        setLoading(true)
        setError(null)
        return loadData()
      })
      .then(setData)
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : fallback))
      .finally(() => setLoading(false))
  }, [fallback, loadData, setError])
  useEffect(() => load(), [load, revision])
  return { data, loading, error, reload: () => setRevision((value) => value + 1), load }
}

function AdminLoadState({
  loading,
  error,
  reload,
}: {
  loading: boolean
  error: string | null
  reload: () => void
}) {
  if (loading) return <DashboardLoading label="Loading administration data" />
  if (error) return <DashboardError message={error} onRetry={reload} />
  return null
}

function AdminFilter({
  label,
  value,
  onChange,
  children,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  children: React.ReactNode
}) {
  return (
    <label className="text-sm font-medium">{label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#100c16]">
        {children}
      </select>
    </label>
  )
}

export function AdminUsersPage() {
  const [search, setSearch] = useState("")
  const [role, setRole] = useState("")
  const [sellerStatus, setSellerStatus] = useState("")
  const [notice, setNotice] = useFeedbackState("success")
  const [actionError, setActionError] = useFeedbackState("error")
  const loadUsers = useCallback(async () => {
    const query = new URLSearchParams()
    if (search.trim()) query.set("search", search.trim())
    if (role) query.set("role", role)
    if (sellerStatus) query.set("sellerStatus", sellerStatus)
    return (await getAdminUsers(query)).users
  }, [role, search, sellerStatus])
  const state = useRevisionLoader(loadUsers, "Could not load users.")

  async function changeBan(user: DashboardUser) {
    const action = user.isBanned ? "unban" : "ban"
    if (!window.confirm(`${action === "ban" ? "Ban" : "Unban"} ${user.name}?`)) return
    try {
      await setUserBanned(user._id, !user.isBanned)
      setNotice(`${user.name} was ${action === "ban" ? "banned" : "unbanned"}.`)
      state.reload()
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Could not update this account.")
    }
  }
  async function promote(user: DashboardUser) {
    if (!window.confirm(`Create a pending seller application for ${user.name}?`)) return
    try {
      await promoteUserToSeller(user._id)
      setNotice("The account has been promoted to a pending seller application.")
      state.reload()
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Could not promote this account.")
    }
  }
  async function reviewPendingSellerAccount(user: DashboardUser, status: "approved" | "rejected") {
    const rejectionInput = status === "rejected"
      ? window.prompt("Reason for rejection (optional):")
      : undefined
    if (rejectionInput === null) return
    const rejectionReason = rejectionInput?.trim()
    if (!window.confirm(`${status === "approved" ? "Approve" : "Reject"} ${user.name}'s seller account?`)) return
    try {
      await reviewSellerAccount({ userId: user._id, status, rejectionReason })
      setNotice(`${user.name}'s seller account was ${status}.`)
      state.reload()
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Could not review this seller account.")
    }
  }

  return (
    <>
      <DashboardHeading eyebrow="Administration" title="Users" description="Search accounts, review account roles, ban or unban users, and promote users to seller applicants." />
      {notice && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-200">{notice}</p>}
      {actionError && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-400/10 dark:text-red-200">{actionError}</p>}
      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <label className="text-sm font-medium sm:col-span-2">Search accounts
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name or email" className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#100c16]" />
        </label>
        <AdminFilter label="Role" value={role} onChange={setRole}><option value="">All roles</option><option value="user">Buyer</option><option value="seller">Seller</option><option value="admin">Admin</option></AdminFilter>
        <AdminFilter label="Seller status" value={sellerStatus} onChange={setSellerStatus}><option value="">Any status</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></AdminFilter>
      </div>
      <AdminLoadState loading={state.loading} error={state.error} reload={state.reload} />
      {!state.loading && !state.error && (state.data?.length ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#100c16]">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-white/5 dark:text-slate-400"><tr><th className="px-5 py-3">Account</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Seller status</th><th className="px-5 py-3">Account</th><th className="px-5 py-3">Actions</th></tr></thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/10">{state.data.map((user) => <tr key={user._id}>
              <td className="px-5 py-4"><p className="font-semibold">{user.name}</p><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{user.email}</p></td>
              <td className="px-5 py-4 capitalize">{user.role}</td><td className="px-5 py-4">{user.sellerStatus ? <StatusBadge status={user.sellerStatus} /> : "—"}</td><td className="px-5 py-4">{user.isBanned ? <StatusBadge status="banned" /> : <StatusBadge status="active" />}</td>
              <td className="px-5 py-4"><div className="flex flex-wrap gap-3 text-xs font-semibold">
                <Link href={`/dashboard/admin/orders?buyerId=${encodeURIComponent(user._id)}`} className="text-violet-700 underline dark:text-violet-300">View orders</Link>
                {user.role === "seller" && user.sellerStatus === "pending" && <>
                  <button type="button" onClick={() => reviewPendingSellerAccount(user, "approved")} className="text-emerald-700 underline dark:text-emerald-300">Approve seller</button>
                  <button type="button" onClick={() => reviewPendingSellerAccount(user, "rejected")} className="text-red-700 underline dark:text-red-300">Reject seller</button>
                </>}
                {user.role === "user" && <button onClick={() => promote(user)} className="text-violet-700 underline dark:text-violet-300">Promote to seller</button>}
                {user.role !== "admin" && <button onClick={() => changeBan(user)} className="text-red-700 underline dark:text-red-300">{user.isBanned ? "Unban" : "Ban"}</button>}
              </div></td>
            </tr>)}</tbody>
          </table>
        </div>
      ) : <DashboardEmpty title="No users found" description="Try changing the search text or filters." />)}
    </>
  )
}

export function AdminSellersPage() {
  const [filter, setFilter] = useState("")
  const [notice, setNotice] = useFeedbackState("success")
  const [actionError, setActionError] = useFeedbackState("error")
  const loadApplications = useCallback(async () => (await getSellerApplications(filter || undefined)).applications, [filter])
  const loadSellers = useCallback(async () => {
    const query = new URLSearchParams({ role: "seller" })
    if (filter) query.set("sellerStatus", filter)
    return (await getAdminUsers(query)).users
  }, [filter])
  const state = useRevisionLoader(loadApplications, "Could not load seller applications.")
  const sellerState = useRevisionLoader(loadSellers, "Could not load seller accounts.")

  async function toggleSellerBan(seller: DashboardUser) {
    const action = seller.isBanned ? "unban" : "ban"
    if (!window.confirm(`${action === "ban" ? "Suspend" : "Restore"} ${seller.businessName || seller.name}?`)) return
    try {
      await setUserBanned(seller._id, !seller.isBanned)
      setNotice(`Seller account ${action === "ban" ? "suspended" : "restored"}.`)
      sellerState.reload()
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Could not update this seller account.")
    }
  }

  async function review(application: SellerApplication, status: "approved" | "rejected") {
    const rejectionReason = status === "rejected" ? window.prompt("Reason for rejection (required):")?.trim() : undefined
    if (status === "rejected" && !rejectionReason) return
    if (!window.confirm(`${status === "approved" ? "Approve" : "Reject"} ${application.businessName}'s application?`)) return
    try {
      await reviewSellerApplication({ applicationId: application._id, status, rejectionReason })
      setNotice(`Application ${status}.`)
      state.reload()
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Could not review this seller application.")
    }
  }

  return (
    <>
      <DashboardHeading eyebrow="Administration" title="Seller applications" description="Review business details and approve, reject, or inspect seller applications." />
      {notice && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-200">{notice}</p>}
      {actionError && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-400/10 dark:text-red-200">{actionError}</p>}
      <div className="mb-4 max-w-xs"><AdminFilter label="Application status" value={filter} onChange={setFilter}><option value="">All applications</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></AdminFilter></div>
      <section className="mb-6">
        <h2 className="mb-3 text-lg font-semibold">Seller accounts</h2>
        <AdminLoadState loading={sellerState.loading} error={sellerState.error} reload={sellerState.reload} />
        {!sellerState.loading && !sellerState.error && (sellerState.data?.length ? (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#100c16]">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-white/5 dark:text-slate-400"><tr><th className="px-5 py-3">Seller</th><th className="px-5 py-3">Verification</th><th className="px-5 py-3">Account</th><th className="px-5 py-3">Actions</th></tr></thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">{sellerState.data.map((seller) => <tr key={seller._id}>
                <td className="px-5 py-4"><p className="font-semibold">{seller.businessName || seller.name}</p><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{seller.email} · {seller._id}</p></td>
                <td className="px-5 py-4">{seller.sellerStatus ? <StatusBadge status={seller.sellerStatus} /> : "—"}</td>
                <td className="px-5 py-4">{seller.isBanned ? <StatusBadge status="banned" /> : <StatusBadge status="active" />}</td>
                <td className="px-5 py-4"><div className="flex flex-wrap gap-3 text-xs font-semibold"><Link href={`/dashboard/admin/listings?sellerId=${encodeURIComponent(seller._id)}`} className="text-violet-700 underline dark:text-violet-300">Listings</Link><Link href={`/dashboard/admin/orders?sellerId=${encodeURIComponent(seller._id)}`} className="text-violet-700 underline dark:text-violet-300">Sales</Link><button onClick={() => toggleSellerBan(seller)} className="text-red-700 underline dark:text-red-300">{seller.isBanned ? "Restore account" : "Suspend account"}</button></div></td>
              </tr>)}</tbody>
            </table>
          </div>
        ) : <DashboardEmpty title="No seller accounts found" description="Seller accounts matching the selected verification status will appear here." />)}
      </section>
      <AdminLoadState loading={state.loading} error={state.error} reload={state.reload} />
      {!state.loading && !state.error && (state.data?.length ? <div className="grid gap-4 xl:grid-cols-2">{state.data.map((application) => <DashboardPanel key={application._id} title={application.businessName} description={`${application.userId} · Applied ${new Date(application.createdAt).toLocaleDateString()}`} action={<StatusBadge status={application.status} />}>
          <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{application.businessDescription}</p>
          <p className="mt-3 break-all text-xs text-slate-500 dark:text-slate-400">Identity document reference: {application.nidOrDocument}</p>
          {application.status === "approved" && <div className="mt-4 flex gap-4 text-xs font-semibold"><Link href={`/dashboard/admin/listings?sellerId=${encodeURIComponent(application.userId)}`} className="text-violet-700 underline dark:text-violet-300">Inspect listings</Link><Link href={`/dashboard/admin/orders?sellerId=${encodeURIComponent(application.userId)}`} className="text-violet-700 underline dark:text-violet-300">Inspect sales</Link></div>}
        {application.status === "pending" && <div className="mt-4 flex gap-3"><button onClick={() => review(application, "approved")} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white">Approve</button><button onClick={() => review(application, "rejected")} className="rounded-lg bg-red-700 px-3 py-2 text-xs font-semibold text-white">Reject</button></div>}
      </DashboardPanel>)}</div> : <DashboardEmpty title="No applications found" description="Seller applications matching this status will appear here." />)}
    </>
  )
}

export function AdminListingsPage({ initialSellerId = "" }: { initialSellerId?: string }) {
  const [categories, setCategories] = useState<DashboardCategory[]>([])
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [sellerId, setSellerId] = useState(initialSellerId)
  const [notice, setNotice] = useFeedbackState("success")
  const [actionError, setActionError] = useFeedbackState("error")
  const loadListings = useCallback(async () => {
    const query = new URLSearchParams()
    if (search.trim()) query.set("search", search.trim())
    if (status) query.set("status", status)
    if (categoryId) query.set("categoryId", categoryId)
    if (sellerId.trim()) query.set("sellerId", sellerId.trim())
    return (await getAdminListings(query)).listings
  }, [categoryId, search, sellerId, status])
  const state = useRevisionLoader(loadListings, "Could not load listings.")
  useEffect(() => { getAdminCategories().then(({ categories: result }) => setCategories(result)).catch((cause: unknown) => setActionError(cause instanceof Error ? cause.message : "Could not load categories.")) }, [setActionError])

  async function moderate(listing: DashboardListing, action: "approve" | "reject") {
    if (!window.confirm(`${action === "approve" ? "Approve" : "Reject"} "${listing.title}"?`)) return
    try {
      await reviewListing(listing._id, action)
      setNotice(`Listing ${action}d.`)
      state.reload()
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Could not moderate this listing.")
    }
  }
  async function feature(listing: DashboardListing) {
    try {
      await setListingFeatured(listing._id, !listing.isFeatured)
      state.reload()
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Could not update featured status.")
    }
  }
  async function remove(listing: DashboardListing) {
    if (!window.confirm(`Remove "${listing.title}" from the marketplace? Historical orders will be preserved.`)) return
    try {
      await removeAdminListing(listing._id)
      setNotice("Listing removed from public availability.")
      state.reload()
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Could not remove listing.")
    }
  }

  return (
    <>
      <DashboardHeading eyebrow="Administration" title="Listings" description="Search and moderate listing status, feature approved listings, or remove inappropriate content." />
      {notice && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-200">{notice}</p>}
      {actionError && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-400/10 dark:text-red-200">{actionError}</p>}
      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <label className="text-sm font-medium">Search listings<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Title or description" className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#100c16]" /></label>
        <AdminFilter label="Status" value={status} onChange={setStatus}><option value="">All statuses</option>{["pending", "approved", "active", "sold", "rejected"].map((item) => <option key={item}>{item}</option>)}</AdminFilter>
        <AdminFilter label="Category" value={categoryId} onChange={setCategoryId}><option value="">All categories</option>{categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}</AdminFilter>
        <label className="text-sm font-medium">Seller ID<input value={sellerId} onChange={(event) => setSellerId(event.target.value)} placeholder="Inspect one seller's listings" className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#100c16]" /></label>
      </div>
      <AdminLoadState loading={state.loading} error={state.error} reload={state.reload} />
      {!state.loading && !state.error && (state.data?.length ? <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#100c16]"><table className="w-full min-w-[950px] text-left text-sm">
        <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-white/5 dark:text-slate-400"><tr><th className="px-5 py-3">Listing</th><th className="px-5 py-3">Price</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Featured</th><th className="px-5 py-3">Views</th><th className="px-5 py-3">Actions</th></tr></thead>
        <tbody className="divide-y divide-slate-100 dark:divide-white/10">{state.data.map((listing) => <tr key={listing._id}>
          <td className="px-5 py-4"><p className="font-semibold">{listing.title}</p><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{listing._id}</p></td><td className="px-5 py-4">{formatDashboardPrice(listing.price)}</td><td className="px-5 py-4"><StatusBadge status={listing.status} /></td><td className="px-5 py-4">{listing.isFeatured ? "Yes" : "No"}</td><td className="px-5 py-4">{listing.views}</td>
          <td className="px-5 py-4"><div className="flex flex-wrap gap-x-3 gap-y-2 text-xs font-semibold">
            {listing.status === "pending" && <><button onClick={() => moderate(listing, "approve")} className="text-emerald-700 underline dark:text-emerald-300">Approve</button><button onClick={() => moderate(listing, "reject")} className="text-red-700 underline dark:text-red-300">Reject</button></>}
            {(listing.status === "approved" || listing.status === "active") && <button onClick={() => feature(listing)} className="text-violet-700 underline dark:text-violet-300">{listing.isFeatured ? "Unfeature" : "Feature"}</button>}
            <button onClick={() => remove(listing)} className="text-red-700 underline dark:text-red-300">Remove</button>
          </div></td>
        </tr>)}</tbody>
      </table></div> : <DashboardEmpty title="No listings found" description="Try changing your search or filters." />)}
    </>
  )
}

export function AdminCategoriesPage() {
  const loadCategories = useCallback(async () => (await getAdminCategories()).categories, [])
  const state = useRevisionLoader(loadCategories, "Could not load categories.")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useFeedbackState("error")
  const [saving, setSaving] = useState(false)

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const input = {
      name: String(form.get("name") ?? "").trim(),
      description: String(form.get("description") ?? "").trim(),
      image: String(form.get("image") ?? "").trim(),
      isActive: form.get("isActive") === "on",
    }
    setSaving(true)
    setError(null)
    try {
      await saveCategory(input, editingId ?? undefined)
      setEditingId(null)
      event.currentTarget.reset()
      state.reload()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save this category.")
    } finally {
      setSaving(false)
    }
  }
  async function remove(category: DashboardCategory) {
    if (!window.confirm(`Delete category "${category.name}"? Categories with attached listings cannot be deleted.`)) return
    try {
      await deleteCategory(category._id)
      state.reload()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete this category.")
    }
  }
  const editing = state.data?.find((category) => category._id === editingId)

  return (
    <>
      <DashboardHeading eyebrow="Administration" title="Categories" description="Create and maintain marketplace categories. Deletion is blocked when listings are attached." />
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-400/10 dark:text-red-200">{error}</p>}
      <AdminLoadState loading={state.loading} error={state.error} reload={state.reload} />
      {!state.loading && !state.error && <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(300px,0.7fr)]">
        <DashboardPanel title="Category inventory">
          {state.data?.length ? <div className="space-y-3">{state.data.map((category) => <div key={category._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4 dark:border-white/10">
            <div className="min-w-0"><p className="font-semibold">{category.name} <span className="ml-1 align-middle"><StatusBadge status={category.isActive ? "active" : "inactive"} /></span></p><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{category.description}</p></div>
            <div className="flex gap-3 text-xs font-semibold"><button onClick={() => setEditingId(category._id)} className="text-violet-700 underline dark:text-violet-300">Edit</button><button onClick={() => remove(category)} className="text-red-700 underline dark:text-red-300">Delete</button></div>
          </div>)}</div> : <DashboardEmpty title="No categories" description="Add the first category using the form." />}
        </DashboardPanel>
        <DashboardPanel title={editing ? "Edit category" : "Add category"}>
          <form key={editingId ?? "new"} onSubmit={save} className="space-y-4">
            <label className="block text-sm font-medium">Name<input required name="name" defaultValue={editing?.name ?? ""} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#0d0a12]" /></label>
            <label className="block text-sm font-medium">Description<textarea required name="description" rows={3} defaultValue={editing?.description ?? ""} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-[#0d0a12]" /></label>
            <label className="block text-sm font-medium">Image URL<input type="url" name="image" defaultValue={editing?.image ?? ""} className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#0d0a12]" /></label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={editing?.isActive ?? true} />Active</label>
            <div className="flex gap-3"><button disabled={saving} className="rounded-xl bg-violet-800 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : editing ? "Save category" : "Create category"}</button>{editing && <button type="button" onClick={() => setEditingId(null)} className="text-sm font-semibold text-slate-600 dark:text-slate-300">Cancel</button>}</div>
          </form>
        </DashboardPanel>
      </div>}
    </>
  )
}

export function AdminOrdersPage({
  initialBuyerId = "",
  initialSellerId = "",
}: {
  initialBuyerId?: string
  initialSellerId?: string
}) {
  const [status, setStatus] = useState("")
  const [paymentStatus, setPaymentStatus] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [search, setSearch] = useState("")
  const [buyerId, setBuyerId] = useState(initialBuyerId)
  const [sellerId, setSellerId] = useState(initialSellerId)
  const [actionError, setActionError] = useFeedbackState("error")
  const loadOrders = useCallback(async () => {
    const query = new URLSearchParams()
    if (status) query.set("status", status)
    if (paymentStatus) query.set("paymentStatus", paymentStatus)
    if (startDate) query.set("startDate", startDate)
    if (endDate) query.set("endDate", endDate)
    if (search.trim()) query.set("search", search.trim())
    if (buyerId.trim()) query.set("buyerId", buyerId.trim())
    if (sellerId.trim()) query.set("sellerId", sellerId.trim())
    return (await getAdminOrders(query)).orders
  }, [buyerId, endDate, paymentStatus, search, sellerId, startDate, status])
  const state = useRevisionLoader(loadOrders, "Could not load orders.")

  async function refund(order: DashboardOrder) {
    if (!window.confirm(`Issue a refund for ${formatDashboardPrice(order.amount)} on order ${order._id}?`)) return
    try {
      await refundOrder(order._id)
      state.reload()
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Could not refund this order.")
    }
  }
  return (
    <>
      <DashboardHeading eyebrow="Administration" title="Orders" description="Search order records and filter by order/payment status or date. Refund eligible orders." />
      {actionError && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-400/10 dark:text-red-200">{actionError}</p>}
      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <label className="text-sm font-medium xl:col-span-2">Search order / buyer / seller<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search term or ID" className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#100c16]" /></label>
        <AdminFilter label="Order status" value={status} onChange={setStatus}><option value="">All statuses</option>{["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"].map((item) => <option key={item}>{item}</option>)}</AdminFilter>
        <AdminFilter label="Payment status" value={paymentStatus} onChange={setPaymentStatus}><option value="">All payments</option>{["unpaid", "paid", "failed", "refunded"].map((item) => <option key={item}>{item}</option>)}</AdminFilter>
        <label className="text-sm font-medium">From<input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#100c16]" /></label>
        <label className="text-sm font-medium">To<input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#100c16]" /></label>
        <label className="text-sm font-medium xl:col-span-2">Seller ID<input value={sellerId} onChange={(event) => setSellerId(event.target.value)} placeholder="Inspect seller sales" className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#100c16]" /></label>
        <label className="text-sm font-medium xl:col-span-2">Buyer ID<input value={buyerId} onChange={(event) => setBuyerId(event.target.value)} placeholder="Inspect buyer orders" className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 dark:border-white/10 dark:bg-[#100c16]" /></label>
      </div>
      <AdminLoadState loading={state.loading} error={state.error} reload={state.reload} />
      {!state.loading && !state.error && (state.data?.length ? <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#100c16]"><table className="w-full min-w-[1050px] text-left text-sm">
        <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-white/5 dark:text-slate-400"><tr><th className="px-4 py-3">Order / listing</th><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Seller</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Order</th><th className="px-4 py-3">Date / action</th></tr></thead>
        <tbody className="divide-y divide-slate-100 dark:divide-white/10">{state.data.map((order) => <tr key={order._id}>
          <td className="px-4 py-4"><p className="font-semibold">{order.listing?.title ?? "Listing unavailable"}</p><p className="mt-1 font-mono text-[10px] text-slate-500">{order._id}</p></td><td className="px-4 py-4">{order.buyer?.name ?? order.buyerId}<p className="text-xs text-slate-500">{order.buyer?.email}</p></td><td className="px-4 py-4">{order.seller?.name ?? order.sellerId}<p className="text-xs text-slate-500">{order.seller?.email}</p></td><td className="px-4 py-4">{formatDashboardPrice(order.amount)}</td><td className="px-4 py-4"><StatusBadge status={order.paymentStatus} /></td><td className="px-4 py-4"><StatusBadge status={order.status} /></td>
          <td className="px-4 py-4 whitespace-nowrap">{new Date(order.createdAt).toLocaleDateString()}{order.paymentStatus === "paid" && order.status !== "refunded" && <button onClick={() => refund(order)} className="mt-2 block text-xs font-semibold text-red-700 underline dark:text-red-300">Refund</button>}</td>
        </tr>)}</tbody>
      </table></div> : <DashboardEmpty title="No orders found" description="Try changing the order search, date range, or status filters." />)}
    </>
  )
}

export function AdminTransactionsPage() {
  const loadPayments = useCallback(async () => {
    const [{ payments }, { analytics }] = await Promise.all([getAdminPayments(), getAdminAnalytics()])
    return { payments, revenue: analytics.totalRevenue }
  }, [])
  const state = useRevisionLoader(loadPayments, "Could not load transaction history.")
  const payments = state.data?.payments ?? []
  return (
    <>
      <DashboardHeading eyebrow="Administration" title="Transactions" description="Payment records, gateway transaction IDs, order references, methods, and statuses." />
      <div className="mb-5 grid gap-4 sm:grid-cols-2"><DashboardPanel title="Platform revenue"><p className="text-2xl font-semibold">{state.data ? formatDashboardPrice(state.data.revenue) : "—"}</p><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Revenue calculated by the server&apos;s MongoDB aggregation.</p></DashboardPanel><DashboardPanel title="Transaction records"><p className="text-2xl font-semibold">{state.data ? payments.length : "—"}</p><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">All stored payment statuses.</p></DashboardPanel></div>
      <AdminLoadState loading={state.loading} error={state.error} reload={state.reload} />
      {!state.loading && !state.error && (payments.length ? <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#100c16]"><table className="w-full min-w-[1000px] text-left text-sm">
        <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-white/5 dark:text-slate-400"><tr><th className="px-4 py-3">Transaction ID</th><th className="px-4 py-3">Order ID</th><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Seller</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Method</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Date</th></tr></thead>
        <tbody className="divide-y divide-slate-100 dark:divide-white/10">{payments.map((payment) => <tr key={payment._id}><td className="px-4 py-4 font-mono text-xs">{payment.transactionId}</td><td className="px-4 py-4 font-mono text-xs">{payment.orderId}</td><td className="px-4 py-4">{payment.buyerId ?? "—"}</td><td className="px-4 py-4">{payment.sellerId ?? "—"}</td><td className="px-4 py-4">{formatDashboardPrice(payment.amount)}</td><td className="px-4 py-4 uppercase">{payment.method}</td><td className="px-4 py-4"><StatusBadge status={payment.status} /></td><td className="px-4 py-4 whitespace-nowrap">{new Date(payment.createdAt).toLocaleDateString()}</td></tr>)}</tbody>
      </table></div> : <DashboardEmpty title="No transactions found" description="Payment transactions will appear after checkout." />)}
    </>
  )
}

export function AdminReviewsPage() {
  const loadReviews = useCallback(async () => (await getAdminReviews()).reviews, [])
  const state = useRevisionLoader(loadReviews, "Could not load reviews.")
  const [actionError, setActionError] = useFeedbackState("error")
  async function remove(review: DashboardReview) {
    if (!window.confirm("Remove this review? This action cannot be undone.")) return
    try {
      await deleteAdminReview(review._id)
      state.reload()
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Could not remove this review.")
    }
  }
  return (
    <>
      <DashboardHeading eyebrow="Administration" title="Reviews" description="Inspect community feedback and remove abusive or fraudulent reviews." />
      {actionError && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-400/10 dark:text-red-200">{actionError}</p>}
      <AdminLoadState loading={state.loading} error={state.error} reload={state.reload} />
      {!state.loading && !state.error && (state.data?.length ? <div className="grid gap-4 xl:grid-cols-2">{state.data.map((review) => <DashboardPanel key={review._id} title={review.listing?.title ?? "Listing review"} description={`${review.seller?.name ?? review.sellerId} · ${new Date(review.createdAt).toLocaleDateString()}`} action={<span aria-label={`${review.rating} out of 5 stars`} className="text-amber-600">{review.rating}/5 ★</span>}>
        <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">{review.comment}</p>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Reviewer: {review.reviewerId} · Order: {review.orderId}</p>
        <button onClick={() => remove(review)} className="mt-4 text-xs font-semibold text-red-700 underline dark:text-red-300">Remove review</button>
      </DashboardPanel>)}</div> : <DashboardEmpty title="No reviews" description="Submitted reviews will appear here for administrative review." />)}
    </>
  )
}
