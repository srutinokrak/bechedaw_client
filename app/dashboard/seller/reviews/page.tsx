import { SellerReviewsPage } from "@/components/dashboard/seller-pages"
import { requireDashboardUser } from "@/lib/dashboard-session"

export default async function SellerReviewsRoute() {
  const user = await requireDashboardUser(["seller"], "/dashboard/seller/reviews")
  return <SellerReviewsPage sellerId={user._id} />
}
