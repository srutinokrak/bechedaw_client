import { getAuthToken } from "@/lib/auth-client"

export type DashboardRole = "user" | "seller" | "admin"

export type DashboardUser = {
  _id: string
  id?: string
  name: string
  email: string
  role: DashboardRole
  sellerStatus?: "pending" | "approved" | "rejected"
  profileImage?: string
  phone?: string
  address?: string
  businessName?: string
  businessDescription?: string
  isBanned?: boolean
  createdAt?: string
}

export type DashboardListing = {
  _id: string
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string
  condition: "new" | "like-new" | "used" | "refurbished"
  location: string
  sellerId: string
  status: "pending" | "approved" | "rejected" | "sold" | "active"
  isFeatured: boolean
  views: number
  createdAt?: string
}

export type DashboardOrder = {
  _id: string
  buyerId: string
  sellerId: string
  listingId: string
  amount: number
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded"
  paymentStatus: "unpaid" | "paid" | "failed" | "refunded"
  shippingAddress: string
  createdAt: string
  updatedAt: string
  listing?: {
    title: string
    description?: string
    images?: string[]
    condition?: string
    location?: string
    categoryId?: string
  } | null
  buyer?: { name: string; email: string } | null
  seller?: { name: string; email: string; businessName?: string } | null
}

export type DashboardReview = {
  _id: string
  orderId: string
  reviewerId: string
  sellerId: string
  listingId: string
  rating: number
  comment: string
  createdAt: string
  listing?: { title: string } | null
  seller?: { name: string } | null
}

export type DashboardCategory = {
  _id: string
  name: string
  description: string
  image?: string
  isActive: boolean
}

export type SellerApplication = {
  _id: string
  userId: string
  businessName: string
  businessDescription: string
  nidOrDocument: string
  status: "pending" | "approved" | "rejected"
  rejectionReason?: string
  reviewedAt?: string
  createdAt: string
}

export type DashboardPayment = {
  _id: string
  orderId: string
  transactionId: string
  amount: number
  method: string
  status: "pending" | "paid" | "failed" | "refunded"
  createdAt: string
  buyerId?: string | null
  sellerId?: string | null
}

export type BuyerAnalytics = {
  totalOrders: number
  amountSpent: number
  wishlistCount: number
  monthlyOrders: Array<{ month: string; orders: number; revenue: number }>
  recentOrders: DashboardOrder[]
  recentReviews: DashboardReview[]
}

export type Notification = {
  _id: string
  type: NotificationType
  title: string
  message: string
  isRead: boolean
  createdAt: string
  relatedId?: string
  relatedType?: string
}

export type NotificationType = 
  | "seller_application_approved"
  | "seller_application_rejected"
  | "order_placed"
  | "payment_completed"
  | "payment_failed"
  | "payment_refunded"
  | "listing_approved"
  | "listing_rejected"
  | "order_shipped"
  | "order_delivered"

export interface NotificationPreferences {
  emailNotifications: boolean
  pushNotifications: boolean
}

export type SellerAnalytics = {
  listings: { active: number; pending: number; sold: number; total: number }
  totalOrders: number
  revenue: number
  pendingShipments: number
  monthlyListings: Array<{ month: string; count: number }>
  monthlyRevenue: Array<{ month: string; revenue: number }>
  recentOrders: DashboardOrder[]
}

export type AdminAnalytics = {
  totalUsers: number
  totalSellers: number
  pendingSellers: number
  approvedSellers: number
  totalListings: number
  listingStatuses: { active: number; pending: number; sold: number; rejected: number }
  totalOrders: number
  totalRevenue: number
  monthlyListings: Array<{ month: string; count: number }>
  monthlyOrders: Array<{ month: string; count: number }>
  monthlyRevenue: Array<{ month: string; revenue: number }>
  popularCategories: Array<{ categoryId: string; name: string | null; count: number }>
  sellerApplications: {
    pending: number
    statusCounts: Array<{ _id: string; count: number }>
    monthlyStatuses: Array<{ month: string; status: string; count: number }>
  }
}

const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/+$/, "")

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

export async function dashboardRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = await getAuthToken()
  const headers = new Headers(init.headers)
  headers.set("Authorization", `Bearer ${token}`)
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  let response: Response
  try {
    response = await fetch(`${apiBaseUrl}/api${path}`, {
      ...init,
      headers,
      cache: "no-store",
    })
  } catch {
    throw new Error("Bechedaw could not reach the marketplace server. Please try again.")
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new Error("The marketplace server returned an invalid response.")
  }
  if (!isRecord(payload)) {
    throw new Error("The marketplace server returned an invalid response.")
  }
  if (!response.ok || payload.success !== true) {
    throw new Error(
      typeof payload.message === "string"
        ? payload.message
        : "The requested dashboard information could not be loaded.",
    )
  }

  return payload as T
}

function jsonBody(value: unknown): string {
  return JSON.stringify(value)
}

export async function getDashboardUser() {
  return dashboardRequest<{ user: DashboardUser }>("/users/me")
}

export async function updateDashboardUser(input: Partial<DashboardUser>) {
  return dashboardRequest<{ user: DashboardUser }>("/users/me", {
    method: "PATCH",
    body: jsonBody(input),
  })
}

export async function getBuyerAnalytics() {
  return dashboardRequest<{ analytics: BuyerAnalytics }>("/analytics/buyer")
}

export async function getSellerAnalytics() {
  return dashboardRequest<{ analytics: SellerAnalytics }>("/analytics/seller")
}

export async function getAdminAnalytics() {
  return dashboardRequest<{ analytics: AdminAnalytics }>("/analytics/admin")
}

export async function getBuyerOrders() {
  return dashboardRequest<{ orders: DashboardOrder[] }>("/orders/mine")
}

export async function getMyPayments() {
  return dashboardRequest<{ payments: DashboardPayment[] }>("/payments/mine")
}

export async function getOrder(id: string) {
  return dashboardRequest<{ order: DashboardOrder }>(`/orders/${encodeURIComponent(id)}`)
}

export async function createOrderForCheckout(input: {
  listingId: string
  shippingAddress: string
}) {
  return dashboardRequest<{ order: DashboardOrder }>("/orders", {
    method: "POST",
    body: jsonBody(input),
  })
}

export async function createCheckoutSession(orderId: string) {
  return dashboardRequest<{ checkoutUrl: string }>("/payments/checkout", {
    method: "POST",
    body: jsonBody({ orderId }),
  })
}

export async function cancelOrder(id: string) {
  return dashboardRequest<{ message: string }>(`/orders/${encodeURIComponent(id)}/cancel`, {
    method: "PATCH",
  })
}

export async function markOrderDelivered(id: string) {
  return dashboardRequest<{ message: string }>(`/orders/${encodeURIComponent(id)}/deliver`, {
    method: "PATCH",
  })
}

export async function markOrderShipped(id: string) {
  return dashboardRequest<{ message: string }>(`/orders/${encodeURIComponent(id)}/ship`, {
    method: "PATCH",
  })
}

export async function markSaleDelivered(id: string) {
  return dashboardRequest<{ message: string }>(`/orders/${encodeURIComponent(id)}/seller-deliver`, {
    method: "PATCH",
  })
}

export async function getSellerSales() {
  return dashboardRequest<{ orders: DashboardOrder[] }>("/orders/sales")
}

export async function getSellerListings() {
  return dashboardRequest<{ listings: DashboardListing[] }>("/listings/mine")
}

export async function getListing(id: string) {
  return dashboardRequest<{ listing: DashboardListing }>(`/listings/${encodeURIComponent(id)}`)
}

export async function saveListing(input: Partial<DashboardListing>, id?: string) {
  return dashboardRequest<{ listing: DashboardListing }>(
    id ? `/listings/${encodeURIComponent(id)}` : "/listings",
    {
      method: id ? "PUT" : "POST",
      body: jsonBody(input),
    },
  )
}

export async function deleteSellerListing(id: string) {
  return dashboardRequest<{ message: string }>(`/listings/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
}

export async function getBuyerReviews() {
  return dashboardRequest<{ reviews: DashboardReview[] }>("/reviews/mine")
}

export async function getSellerReviews(sellerId: string) {
  return dashboardRequest<{ reviews: DashboardReview[] }>(`/reviews/seller/${encodeURIComponent(sellerId)}`)
}

export async function submitReview(input: { orderId: string; rating: number; comment: string }) {
  return dashboardRequest<{ review: DashboardReview }>("/reviews", {
    method: "POST",
    body: jsonBody(input),
  })
}

export async function getSellerApplication() {
  return dashboardRequest<{ application: SellerApplication | null }>("/seller-applications/my-application")
}

export async function applyToSell(input: {
  businessName: string
  businessDescription: string
  nidOrDocument: string
}) {
  return dashboardRequest<{ application: SellerApplication }>("/seller-applications/apply", {
    method: "POST",
    body: jsonBody(input),
  })
}

export async function getAdminUsers(query: URLSearchParams = new URLSearchParams()) {
  const suffix = query.size ? `?${query.toString()}` : ""
  return dashboardRequest<{ users: DashboardUser[] }>(`/users/admin${suffix}`)
}

export async function setUserBanned(id: string, isBanned: boolean) {
  return dashboardRequest<{ message: string }>(`/users/admin/${encodeURIComponent(id)}/ban`, {
    method: "PATCH",
    body: jsonBody({ isBanned }),
  })
}

export async function promoteUserToSeller(id: string) {
  return dashboardRequest<{ message: string }>(
    `/users/admin/${encodeURIComponent(id)}/promote-seller`,
    { method: "PATCH" },
  )
}

export async function reviewSellerAccount(input: {
  userId: string
  status: "approved" | "rejected"
  rejectionReason?: string
}) {
  return dashboardRequest<{ message: string }>(
    `/users/admin/${encodeURIComponent(input.userId)}/seller-review`,
    {
      method: "PATCH",
      body: jsonBody({
        status: input.status,
        ...(input.rejectionReason ? { rejectionReason: input.rejectionReason } : {}),
      }),
    },
  )
}

export async function getSellerApplications(status?: string) {
  const query = status ? `?status=${encodeURIComponent(status)}` : ""
  return dashboardRequest<{ applications: SellerApplication[] }>(`/seller-applications/all${query}`)
}

export async function reviewSellerApplication(input: {
  applicationId: string
  status: "approved" | "rejected"
  rejectionReason?: string
}) {
  return dashboardRequest<{ message: string }>("/seller-applications/review", {
    method: "POST",
    body: jsonBody(input),
  })
}

export async function getAdminListings(query: URLSearchParams = new URLSearchParams()) {
  const suffix = query.size ? `?${query.toString()}` : ""
  return dashboardRequest<{ listings: DashboardListing[] }>(`/listings/admin${suffix}`)
}

export async function reviewListing(id: string, action: "approve" | "reject") {
  return dashboardRequest<{ message: string }>(
    `/listings/${encodeURIComponent(id)}/${action}`,
    { method: "POST" },
  )
}

export async function setListingFeatured(id: string, isFeatured: boolean) {
  return dashboardRequest<{ message: string }>(`/listings/${encodeURIComponent(id)}/feature`, {
    method: "POST",
    body: jsonBody({ isFeatured }),
  })
}

export async function removeAdminListing(id: string) {
  return dashboardRequest<{ message: string }>(
    `/listings/${encodeURIComponent(id)}/remove`,
    { method: "DELETE" },
  )
}

export async function getAdminCategories() {
  return dashboardRequest<{ categories: DashboardCategory[] }>("/categories/admin")
}

export async function saveCategory(
  input: Partial<DashboardCategory>,
  id?: string,
) {
  return dashboardRequest<{ category: DashboardCategory }>(
    id ? `/categories/${encodeURIComponent(id)}` : "/categories",
    {
      method: id ? "PUT" : "POST",
      body: jsonBody(input),
    },
  )
}

export async function deleteCategory(id: string) {
  return dashboardRequest<{ message: string }>(`/categories/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
}

export async function getAdminOrders(query: URLSearchParams = new URLSearchParams()) {
  const suffix = query.size ? `?${query.toString()}` : ""
  return dashboardRequest<{ orders: DashboardOrder[] }>(`/orders/admin${suffix}`)
}

export async function getAdminPayments() {
  return dashboardRequest<{ payments: DashboardPayment[] }>("/payments/admin")
}

export async function refundOrder(id: string) {
  return dashboardRequest<{ message: string }>(
    `/payments/admin/${encodeURIComponent(id)}/refund`,
    { method: "POST" },
  )
}

export async function getAdminReviews() {
  return dashboardRequest<{ reviews: DashboardReview[] }>("/reviews/admin")
}

export async function getUserNotifications() {
  return dashboardRequest<{ notifications: Notification[]; unreadCount: number }>("/notifications")
}

export async function markNotificationRead(id: string) {
  return dashboardRequest<{ message: string }>(`/notifications/${encodeURIComponent(id)}/read`, {
    method: "PATCH",
  })
}

export async function markAllNotificationsRead() {
  return dashboardRequest<{ message: string }>("/notifications/read-all", {
    method: "PATCH",
  })
}

export async function deleteAdminReview(id: string) {
  return dashboardRequest<{ message: string }>(`/reviews/admin/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
}
