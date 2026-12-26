"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Boxes,
  ClipboardList,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Package,
  ShoppingBag,
  Store,
  Tags,
  Users,
  WalletCards,
  X,
} from "lucide-react"
import { signOut } from "@/lib/auth-client"
import type { DashboardRole, DashboardUser } from "@/lib/dashboard-api"

type NavItem = { href: string; label: string; icon: typeof LayoutDashboard }

const navigation: Record<DashboardRole, NavItem[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/user/orders", label: "My orders", icon: ShoppingBag },
    { href: "/dashboard/user/reviews", label: "My reviews", icon: MessageSquareText },
    { href: "/dashboard/user/become-seller", label: "Become a seller", icon: Store },
    { href: "/dashboard/user/profile", label: "Profile settings", icon: Users },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/seller/listings", label: "My listings", icon: Package },
    { href: "/dashboard/seller/listings/create", label: "Create listing", icon: Boxes },
    { href: "/dashboard/seller/sales", label: "Sales", icon: ClipboardList },
    { href: "/dashboard/seller/reviews", label: "Seller reviews", icon: MessageSquareText },
    { href: "/dashboard/seller/purchases", label: "My purchases", icon: ShoppingBag },
    { href: "/dashboard/seller/profile", label: "Business profile", icon: Users },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Sellers", icon: Store },
    { href: "/dashboard/admin/listings", label: "Listings", icon: Package },
    { href: "/dashboard/admin/categories", label: "Categories", icon: Tags },
    { href: "/dashboard/admin/orders", label: "Orders", icon: ClipboardList },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: WalletCards },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: MessageSquareText },
  ],
}

export function DashboardShell({
  role,
  user,
  children,
  pendingSeller = false,
}: {
  role: DashboardRole
  user: DashboardUser
  children: React.ReactNode
  pendingSeller?: boolean
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const links = pendingSeller ? navigation.seller.slice(0, 1) : navigation[role]
  const roleLabel = role === "user" ? "Buyer account" : role === "seller" ? "Seller workspace" : "Platform admin"

  async function handleSignOut() {
    await signOut()
    router.replace("/")
    router.refresh()
  }

  return (
    <div className="min-h-[calc(100vh-9rem)] bg-[#faf8ff] text-slate-950 dark:bg-[#090710] dark:text-white">
      <div className="mx-auto flex min-h-[calc(100vh-9rem)] max-w-[1600px]">
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white px-4 py-6 dark:border-white/10 dark:bg-[#0d0a12] lg:block">
          <div className="mb-8 rounded-2xl bg-gradient-to-br from-violet-800 to-fuchsia-700 p-4 text-white">
            <p className="text-xs font-medium text-white/70">Bechedaw.com</p>
            <p className="mt-1 font-semibold">{roleLabel}</p>
          </div>
          <nav aria-label={`${roleLabel} navigation`} className="space-y-1">
            {links.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || (href !== `/dashboard/${role}` && pathname.startsWith(`${href}/`))
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-violet-50 text-violet-800 dark:bg-violet-400/10 dark:text-violet-200"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                  }`}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  {label}
                </Link>
              )
            })}
          </nav>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-8 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-left text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
          >
            Sign out
          </button>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur dark:border-white/10 dark:bg-[#0d0a12]/95 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMenuOpen((open) => !open)}
                  aria-label={menuOpen ? "Close dashboard navigation" : "Open dashboard navigation"}
                  aria-expanded={menuOpen}
                  className="grid size-10 place-items-center rounded-xl border border-slate-200 text-slate-700 lg:hidden dark:border-white/10 dark:text-slate-200"
                >
                  {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
                </button>
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{roleLabel}</p>
                  <p className="text-sm font-semibold text-slate-950 dark:text-white">Dashboard</p>
                </div>
              </div>
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-violet-100 text-sm font-bold text-violet-800 dark:bg-violet-400/15 dark:text-violet-200">
                  {user.name.trim().charAt(0).toUpperCase() || "B"}
                </span>
                <div className="hidden min-w-0 sm:block">
                  <p className="max-w-48 truncate text-sm font-semibold">{user.name}</p>
                  <p className="max-w-48 truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="rounded-lg px-2 py-2 text-xs font-semibold text-violet-800 hover:bg-violet-50 sm:hidden dark:text-violet-200 dark:hover:bg-white/5"
                >
                  Sign out
                </button>
              </div>
            </div>
            {menuOpen && (
              <nav aria-label="Mobile dashboard navigation" className="mt-3 grid gap-1 border-t border-slate-100 pt-3 sm:grid-cols-2 dark:border-white/10">
                {links.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-violet-50 dark:text-slate-200 dark:hover:bg-white/5"
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {label}
                  </Link>
                ))}
                <button type="button" onClick={handleSignOut} className="px-3 py-2 text-left text-sm font-medium text-slate-700 dark:text-slate-200">
                  Sign out
                </button>
              </nav>
            )}
          </header>
          <main className="w-full px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
