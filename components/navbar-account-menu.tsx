"use client"

import Image from "next/image"
import Link from "next/link"
import { useRef, useState } from "react"
import { ChevronDown, LayoutDashboard, LogOut, Package, Settings, ShoppingBag } from "lucide-react"
import { getDashboardPath } from "@/lib/dashboard-navigation"

type Account = { name: string; role?: unknown; profileImage?: string | null; image?: string | null }

export function NavbarAccountMenu({ user, signingOut, onSignOut, onNavigate }: {
  user: Account
  signingOut: boolean
  onSignOut: () => void
  onNavigate?: () => void
}) {
  const details = useRef<HTMLDetailsElement>(null)
  const src = user.profileImage?.trim() || user.image?.trim() || ""
  const [failedSrc, setFailedSrc] = useState("")
  const dashboard = getDashboardPath(user.role)
  const links = [
    ...(dashboard ? [{ href: dashboard, label: "Dashboard", icon: LayoutDashboard }] : []),
    ...(user.role === "seller" ? [{ href: "/dashboard/seller/listings", label: "My Listings", icon: Package }] : []),
    ...(user.role === "user" || user.role === "seller" ? [
      { href: user.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
      { href: user.role === "seller" ? "/dashboard/seller/profile" : "/dashboard/user/profile", label: "Profile Settings", icon: Settings },
    ] : []),
  ]
  function close() {
    if (details.current) details.current.open = false
    onNavigate?.()
  }
  return (
    <details ref={details} className="relative" onKeyDown={(event) => {
      if (event.key === "Escape" && details.current) {
        details.current.open = false
        details.current.querySelector("summary")?.focus()
      }
    }}>
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl border border-slate-200 p-1.5 pr-2 dark:border-white/10 [&::-webkit-details-marker]:hidden">
        <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-violet-100 font-semibold text-violet-800 dark:bg-violet-400/20 dark:text-violet-200">
          {src && failedSrc !== src ? (
            <Image key={src} src={src} alt="" width={36} height={36} unoptimized onError={() => setFailedSrc(src)} className="size-full object-cover" />
          ) : (user.name.trim().charAt(0).toUpperCase() || "U")}
        </span>
        <span className="max-w-28 truncate text-sm font-medium">{user.name}</span>
        <ChevronDown className="size-4 text-slate-500" aria-hidden />
      </summary>
      <div className="absolute right-0 top-full z-50 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-white/10 dark:bg-[#100b17]">
        {links.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} onClick={close} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-violet-50 dark:hover:bg-white/10"><Icon className="size-4" aria-hidden />{label}</Link>
        ))}
        <button type="button" disabled={signingOut} onClick={() => { close(); onSignOut() }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-violet-50 disabled:opacity-50 dark:hover:bg-white/10"><LogOut className="size-4" aria-hidden />{signingOut ? "Signing out…" : "Logout"}</button>
      </div>
    </details>
  )
}
