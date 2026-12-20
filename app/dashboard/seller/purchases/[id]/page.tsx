import { BuyerOrderDetailPage } from "@/components/dashboard/buyer-pages"

export default async function SellerPurchaseDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <BuyerOrderDetailPage orderId={id} basePath="/dashboard/seller/purchases" />
}
