import { ListingsBrowser } from "@/components/listings-browser"

type SearchParams = {
  q?: string | string[]
  search?: string | string[]
  categoryId?: string | string[]
}

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  return (
    <ListingsBrowser
      initialSearch={firstValue(params.search ?? params.q)}
      initialCategoryId={firstValue(params.categoryId)}
    />
  )
}
