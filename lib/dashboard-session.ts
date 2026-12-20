import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import type { DashboardRole, DashboardUser } from "@/lib/dashboard-api"

function isDashboardRole(value: unknown): value is DashboardRole {
  return value === "user" || value === "seller" || value === "admin"
}

export async function requireDashboardUser(
  allowedRoles: DashboardRole[],
  returnTo: string,
): Promise<DashboardUser> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    redirect(`/sign-in?callbackURL=${encodeURIComponent(returnTo)}`)
  }

  const role: unknown = session.user.role
  if (!isDashboardRole(role) || !allowedRoles.includes(role)) {
    redirect("/unauthorized")
  }

  return {
    id: session.user.id,
    _id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role,
    ...(typeof session.user.sellerStatus === "string"
      ? { sellerStatus: session.user.sellerStatus as DashboardUser["sellerStatus"] }
      : {}),
    ...(typeof session.user.profileImage === "string"
      ? { profileImage: session.user.profileImage }
      : {}),
  }
}
