import { Clock3, ShieldCheck } from "lucide-react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { DashboardHeading } from "@/components/dashboard/dashboard-ui"
import { requireDashboardUser } from "@/lib/dashboard-session"

export default async function SellerDashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireDashboardUser(["seller"], "/dashboard/seller")
  const pendingSeller = user.sellerStatus !== "approved"

  return (
    <DashboardShell role="seller" user={user} pendingSeller={pendingSeller}>
      {pendingSeller ? (
        <section className="mx-auto max-w-3xl rounded-3xl border border-amber-200 bg-white p-6 shadow-sm dark:border-amber-400/20 dark:bg-[#100c16] sm:p-9">
          <DashboardHeading
            eyebrow="Seller verification"
            title="Your seller account is awaiting review"
            description="You can continue browsing and buying as a member. Listing and sales tools will be available after an administrator approves your seller account."
          />
          <div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-900 dark:bg-amber-400/10 dark:text-amber-100">
            <Clock3 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <p>Application status: <strong className="capitalize">{user.sellerStatus ?? "pending"}</strong></p>
          </div>
          <p className="mt-5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="size-4 text-violet-600 dark:text-violet-300" aria-hidden="true" />
            Seller-only APIs also verify approval on the server.
          </p>
        </section>
      ) : children}
    </DashboardShell>
  )
}
