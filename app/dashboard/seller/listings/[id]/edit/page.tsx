import { ListingEditorPage } from "@/components/dashboard/seller-pages"

export default async function SellerListingEditRoute({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <ListingEditorPage listingId={id} />
}
