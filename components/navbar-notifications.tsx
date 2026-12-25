"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { BellIcon } from "lucide-react"
import {
  getUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type Notification,
} from "@/lib/dashboard-api"
import { cn } from "@/lib/utils"

export function NavbarNotifications() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const requestVersion = useRef(0)

  const load = useCallback(async () => {
    const version = ++requestVersion.current
    setLoading(true)
    setError(null)
    try {
      const result = await getUserNotifications()
      if (version !== requestVersion.current) return
      setNotifications(result.notifications)
      setUnreadCount(result.unreadCount)
    } catch (cause) {
      if (version === requestVersion.current) {
        setError(cause instanceof Error ? cause.message : "Could not load notifications.")
      }
    } finally {
      if (version === requestVersion.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const versions = requestVersion
    // Defer the request until after mounting.
    const timer = window.setTimeout(() => void load(), 0)
    return () => {
      window.clearTimeout(timer)
      versions.current++
    }
  }, [load])

  useEffect(() => {
    if (!open) return
    function handlePointer(event: PointerEvent) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) setOpen(false)
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener("pointerdown", handlePointer)
    document.addEventListener("keydown", handleKey)
    return () => {
      document.removeEventListener("pointerdown", handlePointer)
      document.removeEventListener("keydown", handleKey)
    }
  }, [open])

  async function markRead(id?: string) {
    setSaving(true)
    setError(null)
    try {
      if (id) await markNotificationRead(id)
      else await markAllNotificationsRead()
      await load()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update notifications.")
    } finally {
      setSaving(false)
    }
  }

  function toggle() {
    if (!open && !loading) void load()
    setOpen(!open)
  }

  return (
    <div ref={container} className="relative ml-auto xl:ml-0">
      <button
        ref={trigger}
        type="button"
        onClick={toggle}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={open}
        aria-controls="navbar-notifications-panel"
        className="relative grid size-10 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-fuchsia-50 hover:text-fuchsia-700 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
      >
        <BellIcon className="size-5" aria-hidden />
        {unreadCount > 0 && (
          <span aria-hidden className="absolute -right-1.5 -top-1.5 min-w-5 rounded-full bg-fuchsia-700 px-1 text-center text-[10px] font-bold leading-5 text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>
      {open && (
        <section
          id="navbar-notifications-panel"
          aria-label="Notifications"
          className="fixed right-4 top-[4.5rem] z-50 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-950 shadow-xl dark:border-white/10 dark:bg-[#100b17] dark:text-white xl:absolute xl:right-0 xl:top-12"
        >
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-white/10">
            <h2 className="font-semibold">Notifications</h2>
            {unreadCount > 0 && (
              <button type="button" disabled={saving || loading} onClick={() => void markRead()} className="text-xs font-semibold text-fuchsia-700 hover:underline disabled:opacity-50 dark:text-fuchsia-300">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-[min(26rem,65vh)] overflow-y-auto">
            {loading ? (
              <p role="status" className="p-4 text-sm text-slate-500">Loading notifications…</p>
            ) : (
              <>
                {error && (
                  <div role="alert" className="p-4 text-sm text-red-700 dark:text-red-300">
                    {error} <button type="button" onClick={() => void load()} className="font-semibold underline">Retry</button>
                  </div>
                )}
                {!error && notifications.length === 0 && <p className="p-4 text-sm text-slate-500 dark:text-slate-400">No notifications yet.</p>}
                {notifications.map((item) => (
                  <article key={item._id} className={cn(
                    "border-b border-slate-100 px-4 py-3 last:border-0 dark:border-white/10",
                    !item.isRead && "bg-fuchsia-50 dark:bg-fuchsia-400/10",
                  )}>
                    <div className="flex items-start gap-2">
                      {!item.isRead && <span aria-label="Unread" className="mt-1.5 size-2 shrink-0 rounded-full bg-fuchsia-600" />}
                      <h3 className="text-sm font-semibold">{item.title}</h3>
                    </div>
                    <p className="mt-1 break-words text-sm text-slate-600 dark:text-slate-300">{item.message}</p>
                    <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString()}</time>
                      {!item.isRead && <button type="button" disabled={saving} onClick={() => void markRead(item._id)} className="font-semibold text-fuchsia-700 hover:underline disabled:opacity-50 dark:text-fuchsia-300">Mark read</button>}
                    </div>
                  </article>
                ))}
              </>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
