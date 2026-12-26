"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { CheckCircle2, AlertCircle, X } from "lucide-react"

type ToastKind = "success" | "error"
type Toast = { id: number; kind: ToastKind; message: string }
const eventName = "bechedaw:feedback"

export function notify(kind: ToastKind, message: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(eventName, { detail: { kind, message } }))
  }
}

// Keep the inline message available after the temporary toast disappears.
export function useFeedbackState(kind: ToastKind) {
  const [value, setValue] = useState<string | null>(null)
  useEffect(() => {
    if (value) notify(kind, value)
  }, [kind, value])
  return [value, setValue] as const
}

function ToastItem({ toast, dismiss }: { toast: Toast; dismiss: (id: number) => void }) {
  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(toast.id), 6000)
    return () => window.clearTimeout(timer)
  }, [toast.id, dismiss])
  const Icon = toast.kind === "success" ? CheckCircle2 : AlertCircle
  return (
    <div role={toast.kind === "error" ? "alert" : "status"} className={`flex items-start gap-3 rounded-xl border p-4 shadow-lg ${toast.kind === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-400/30 dark:bg-[#10251e] dark:text-emerald-100" : "border-red-200 bg-red-50 text-red-900 dark:border-red-400/30 dark:bg-[#2b171c] dark:text-red-100"}`}>
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <p className="flex-1 text-sm leading-5">{toast.message}</p>
      <button type="button" aria-label="Dismiss notification" onClick={() => dismiss(toast.id)} className="rounded p-1 hover:bg-black/10 dark:hover:bg-white/10"><X className="size-4" /></button>
    </div>
  )
}

export function FeedbackToasts() {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(0)
  const dismiss = useCallback((id: number) => setToasts((items) => items.filter((item) => item.id !== id)), [])
  useEffect(() => {
    function receive(event: Event) {
      const { kind, message } = (event as CustomEvent<{ kind: ToastKind; message: string }>).detail
      const toast = { id: ++nextId.current, kind, message }
      setToasts((items) => [...items.slice(-3), toast])
    }
    window.addEventListener(eventName, receive)
    return () => window.removeEventListener(eventName, receive)
  }, [])
  return <div aria-label="Notifications" className="pointer-events-none fixed top-4 right-4 z-[100] grid w-[min(24rem,calc(100vw-2rem))] gap-2">{toasts.map((toast) => <div key={toast.id} className="pointer-events-auto"><ToastItem toast={toast} dismiss={dismiss} /></div>)}</div>
}
