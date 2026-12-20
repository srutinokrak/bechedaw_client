import { AdminListingsPage } from "@/components/dashboard/admin-pages"

export default async function AdminListingsRoute({
  searchParams,
}: {
  searchParams: Promise<{ sellerId?: string }>
}) {
  const { sellerId } = await searchParams
  return <AdminListingsPage initialSellerId={sellerId} />
}
