export type AuthenticatedDashboardIdentity = {
  role?: unknown
  sellerStatus?: unknown
}

export function getDashboardPath(role: unknown): string | null {
  if (role === "user") return "/dashboard/user"
  if (role === "seller") return "/dashboard/seller"
  if (role === "admin") return "/dashboard/admin"
  return null
}

function canAccessPath(role: string, pathname: string): boolean {
  if (pathname === "/dashboard/user" || pathname.startsWith("/dashboard/user/")) {
    return role === "user" || role === "seller"
  }
  if (pathname === "/dashboard/seller" || pathname.startsWith("/dashboard/seller/")) {
    return role === "seller"
  }
  if (pathname === "/dashboard/admin" || pathname.startsWith("/dashboard/admin/")) {
    return role === "admin"
  }
  return !pathname.startsWith("/dashboard/")
}

export function getPostLoginDestination(
  identity: AuthenticatedDashboardIdentity,
  callbackURL: string | undefined,
  origin: string,
): string | null {
  const defaultPath = getDashboardPath(identity.role)
  if (!defaultPath || !callbackURL || callbackURL.length > 2048) return defaultPath
  if (callbackURL.startsWith("//") || callbackURL.includes("\\")) return defaultPath

  try {
    const appOrigin = new URL(origin).origin
    const destination = new URL(callbackURL, appOrigin)
    if (destination.origin !== appOrigin) return defaultPath
    if (destination.pathname === "/sign-in" || destination.pathname === "/sign-up") {
      return defaultPath
    }
    if (!canAccessPath(String(identity.role), destination.pathname)) return defaultPath

    return `${destination.pathname}${destination.search}${destination.hash}`
  } catch {
    return defaultPath
  }
}
