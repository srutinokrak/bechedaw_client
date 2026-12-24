export type Category = {
  _id: string
  name: string
  description: string
  image?: string
  isActive?: boolean
}

export type Listing = {
  _id: string
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string
  condition: "new" | "like-new" | "used" | "refurbished" | "good"
  location: string
  sellerId: string
  status: "pending" | "approved" | "rejected" | "sold" | "active"
  isFeatured: boolean
  views: number
}

export type ListingPage = {
  listings: Listing[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/+$/, "")

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isCategory(value: unknown): value is Category {
  return (
    isRecord(value) &&
    typeof value._id === "string" &&
    typeof value.name === "string" &&
    typeof value.description === "string" &&
    (value.image === undefined || typeof value.image === "string") &&
    (value.isActive === undefined || typeof value.isActive === "boolean")
  )
}

function isListing(value: unknown): value is Listing {
  return (
    isRecord(value) &&
    typeof value._id === "string" &&
    typeof value.title === "string" &&
    typeof value.description === "string" &&
    Array.isArray(value.images) &&
    value.images.every((image) => typeof image === "string") &&
    typeof value.price === "number" &&
    typeof value.categoryId === "string" &&
    (value.condition === "new" ||
      value.condition === "like-new" ||
      value.condition === "used" ||
      value.condition === "refurbished" ||
      value.condition === "good") &&
    typeof value.location === "string" &&
    typeof value.sellerId === "string" &&
    (value.status === "pending" ||
      value.status === "approved" ||
      value.status === "rejected" ||
      value.status === "sold" ||
      value.status === "active") &&
    typeof value.isFeatured === "boolean" &&
    typeof value.views === "number"
  )
}

async function getPayload(path: string): Promise<Record<string, unknown>> {
  let response: Response
  try {
    response = await fetch(`${apiBaseUrl}/api${path}`, { cache: "no-store" })
  } catch {
    throw new Error("Marketplace service is unavailable. Please try again shortly.")
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new Error("Marketplace service returned an invalid response.")
  }

  if (!isRecord(payload)) {
    throw new Error("Marketplace service returned an invalid response.")
  }
  if (!response.ok || payload.success !== true) {
    throw new Error(
      typeof payload.message === "string"
        ? payload.message
        : "Unable to load marketplace data."
    )
  }
  return payload
}

export async function getCategories(): Promise<Category[]> {
  const payload = await getPayload("/categories");
  if (!Array.isArray(payload.categories) || !payload.categories.every(isCategory)) {
    throw new Error("Marketplace service returned invalid category data.")
  }
  return payload.categories
}

export async function getListings(query: URLSearchParams): Promise<ListingPage> {
  const suffix = query.size > 0 ? `?${query.toString()}` : ""
  const payload = await getPayload(`/listings${suffix}`)
  if (
    !Array.isArray(payload.listings) ||
    !payload.listings.every(isListing) ||
    !isRecord(payload.pagination) ||
    typeof payload.pagination.page !== "number" ||
    typeof payload.pagination.limit !== "number" ||
    typeof payload.pagination.total !== "number" ||
    typeof payload.pagination.totalPages !== "number"
  ) {
    throw new Error("Marketplace service returned invalid listing data.")
  }
  return {
    listings: payload.listings,
    pagination: {
      page: payload.pagination.page,
      limit: payload.pagination.limit,
      total: payload.pagination.total,
      totalPages: payload.pagination.totalPages,
    },
  }
}

export async function getListing(id: string): Promise<Listing> {
  const payload = await getPayload(`/listings/${encodeURIComponent(id)}`)
  if (!isListing(payload.listing)) {
    throw new Error("Marketplace service returned invalid listing data.")
  }
  return payload.listing
}
