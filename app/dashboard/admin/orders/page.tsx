import { AdminOrdersPage } from "@/components/dashboard/admin-pages"

export default async function AdminOrdersRoute({
  searchParams,
}: {
  searchParams: Promise<{ buyerId?: string; sellerId?: string }>
}) {
  const { buyerId, sellerId } = await searchParams
  return <AdminOrdersPage initialBuyerId={buyerId} initialSellerId={sellerId} />
}
