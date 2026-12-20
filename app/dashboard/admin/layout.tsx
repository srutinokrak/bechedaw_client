import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { requireDashboardUser } from "@/lib/dashboard-session"

export default async function AdminDashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireDashboardUser(["admin"], "/dashboard/admin")
  return (
    <DashboardShell role="admin" user={user}>
      {children}
    </DashboardShell>
  )
}
