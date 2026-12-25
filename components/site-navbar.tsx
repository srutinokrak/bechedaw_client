"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  MenuIcon,
  SearchIcon,
  ShoppingBagIcon,
  UserIcon,
  XIcon,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { NavbarNotifications } from "@/components/navbar-notifications"
import { signOut, useSession } from "@/lib/auth-client"
import { getDashboardPath } from "@/lib/dashboard-navigation"
import { cn } from "@/lib/utils"

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
]

function isLinkActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteNavbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [authActionError, setAuthActionError] = useState<string | null>(null)
  const user = session?.user
  const dashboardPath = getDashboardPath(user?.role)

  async function handleSignOut() {
    setSigningOut(true)
    setAuthActionError(null)
    try {
      const result = await signOut()
      if (result.error) throw result.error
      setMenuOpen(false)
      router.replace("/")
      router.refresh()
    } catch {
      setAuthActionError("Could not sign out. Please try again.")
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 text-slate-950 backdrop-blur-xl dark:border-white/10 dark:bg-[#05030b]/95 dark:text-white">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Main navigation"
          className="flex h-18 items-center justify-between"
        >
          <Link
            href="/"
            aria-label="Bechedaw.com home"
            className="flex shrink-0 items-center gap-2"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-violet-600 text-white shadow-[0_8px_24px_rgba(217,70,239,0.24)]">
              <ShoppingBagIcon className="size-5" aria-hidden />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-950 dark:text-white">
              Bechedaw
              <span className="bg-gradient-to-r from-fuchsia-400 to-violet-400 bg-clip-text text-transparent">.com</span>
            </span>
          </Link>

          <div className="hidden items-center gap-5 xl:flex">
            <ul className="flex items-center gap-1">
              {navLinks.map((link) => {
                const active = isLinkActive(pathname, link.href)

                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-400/10 dark:text-fuchsia-200"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                )
              })}
            </ul>

            <Link
              href="/listings"
              aria-label="Search listings"
              className="grid size-9 place-items-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-fuchsia-300 hover:bg-fuchsia-50 hover:text-fuchsia-700 dark:border-white/10 dark:text-slate-300 dark:hover:border-fuchsia-400/40 dark:hover:bg-fuchsia-400/10 dark:hover:text-fuchsia-200"
            >
              <SearchIcon className="size-4" aria-hidden />
            </Link>

            <ThemeToggle />

            {isPending ? (
              <span role="status" className="px-3 text-sm text-slate-500 dark:text-slate-400">Checking account…</span>
            ) : user ? (
              <div className="flex items-center gap-2">
                <span className="max-w-32 truncate text-sm font-medium text-slate-600 dark:text-slate-300">{user.name}</span>
                {dashboardPath && <Link href={dashboardPath} className={cn(buttonVariants({ variant: "ghost" }), "h-10 px-3")}>Dashboard</Link>}
                <button type="button" onClick={handleSignOut} disabled={signingOut} className={cn(buttonVariants(), "h-10 rounded-xl px-4")}>
                  {signingOut ? "Signing out…" : "Sign out"}
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className={cn(
                    buttonVariants({ variant: "ghost" }),
                    "h-10 px-3 text-slate-700 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/5 dark:hover:text-white",
                  )}
                >
                  <UserIcon className="size-4" aria-hidden />
                  Sign In
                </Link>

                <Link
                  href="/sign-up"
                  className={cn(buttonVariants(), "h-10 rounded-xl px-4")}
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {user && !isPending && <NavbarNotifications key={user.id} />}

          <div className="ml-2 flex items-center gap-2 xl:hidden">
            <ThemeToggle />
          <button
            type="button"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex size-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:border-fuchsia-300 hover:bg-fuchsia-50 hover:text-fuchsia-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-500 dark:border-white/10 dark:text-slate-200 dark:hover:border-fuchsia-400/40 dark:hover:bg-fuchsia-400/10 dark:hover:text-fuchsia-200"
          >
            {menuOpen ? (
              <XIcon aria-hidden="true" />
            ) : (
              <MenuIcon aria-hidden="true" />
            )}
          </button>
          </div>
        </nav>

        {menuOpen && (
          <div
            id="mobile-navigation"
            className="absolute left-4 right-4 top-[4.5rem] rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_20px_50px_rgba(217,70,239,0.14)] dark:border-white/10 dark:bg-[#100b17] xl:hidden"
          >
            <ul className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const active = isLinkActive(pathname, link.href)

                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-400/10 dark:text-fuchsia-200"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                )
              })}
            </ul>

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 dark:border-white/10">
              {isPending ? (
                <span role="status" className="col-span-2 px-2 py-2 text-sm text-slate-500 dark:text-slate-400">Checking account…</span>
              ) : user ? (
                <>
                  {dashboardPath && <Link href={dashboardPath} onClick={() => setMenuOpen(false)} className={cn(buttonVariants({ variant: "outline" }), "h-10 rounded-xl")}>Dashboard</Link>}
                  <button type="button" onClick={handleSignOut} disabled={signingOut} className={cn(buttonVariants(), "h-10 w-full rounded-xl")}>
                    {signingOut ? "Signing out…" : "Sign out"}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/sign-in"
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "h-10 rounded-xl",
                    )}
                  >
                    Sign In
                  </Link>

                  <Link
                    href="/sign-up"
                    onClick={() => setMenuOpen(false)}
                    className={cn(buttonVariants(), "h-10 w-full rounded-xl")}
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
        {authActionError && <p role="alert" className="pb-3 text-right text-xs text-red-700 dark:text-red-300">{authActionError}</p>}
      </div>
    </header>
  )
}
