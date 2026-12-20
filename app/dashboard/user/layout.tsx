import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { requireDashboardUser } from "@/lib/dashboard-session"

export default async function BuyerDashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireDashboardUser(["user", "seller"], "/dashboard/user")
  return (
    <DashboardShell role="user" user={user}>
      {children}
    </DashboardShell>
  )
}
