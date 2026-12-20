import { BuyerOrderDetailPage } from "@/components/dashboard/buyer-pages"

export default async function BuyerOrderDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <BuyerOrderDetailPage orderId={id} />
}
