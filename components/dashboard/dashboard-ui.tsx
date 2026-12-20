import type { ReactNode } from "react"
import { AlertCircle, PackageOpen } from "lucide-react"

export function DashboardHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <p className="text-xs font-semibold tracking-[0.16em] text-violet-700 uppercase dark:text-violet-300">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  )
}

export function StatCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string
  value: string
  detail?: string
  icon: ReactNode
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#100c16]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
            {value}
          </p>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-700 dark:bg-violet-400/10 dark:text-violet-200">
          {icon}
        </span>
      </div>
      {detail && <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{detail}</p>}
    </article>
  )
}

export function DashboardPanel({
  title,
  description,
  action,
  children,
}: {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#100c16]">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-950 dark:text-white">{title}</h2>
          {description && (
            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
              {description}
            </p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function DashboardLoading({ label = "Loading dashboard data" }: { label?: string }) {
  return (
    <div aria-label={label} role="status" className="space-y-5">
      <span className="sr-only">{label}</span>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/5"
          />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            key={index}
            className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/5"
          />
        ))}
      </div>
    </div>
  )
}

export function DashboardError({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-200"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold">Dashboard data could not be loaded</p>
          <p className="mt-1">{message}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 font-semibold underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  )
}

export function DashboardEmpty({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center dark:border-white/15">
      <PackageOpen className="mx-auto size-8 text-violet-500" aria-hidden="true" />
      <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-500 dark:text-slate-400">
        {description}
      </p>
    </div>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "paid" || status === "approved" || status === "delivered" || status === "active"
      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300"
      : status === "rejected" || status === "failed" || status === "cancelled" || status === "refunded"
        ? "bg-red-50 text-red-700 dark:bg-red-400/10 dark:text-red-300"
        : "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300"
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${tone}`}>
      {status.replaceAll("-", " ")}
    </span>
  )
}

export function DashboardChart({
  title,
  description,
  points,
  valueLabel = "Count",
  formatValue = (value) => new Intl.NumberFormat().format(value),
}: {
  title: string
  description?: string
  points: Array<{ label: string; value: number }>
  valueLabel?: string
  formatValue?: (value: number) => string
}) {
  const maxValue = Math.max(...points.map((point) => point.value), 0)
  const scaledMax = maxValue || 1
  const width = 720
  const height = 220
  const margin = 24
  const usableWidth = width - margin * 2
  const usableHeight = height - margin * 2
  const coordinates = points.map((point, index) => ({
    ...point,
    x: points.length <= 1 ? width / 2 : margin + (index * usableWidth) / (points.length - 1),
    y: height - margin - (point.value / scaledMax) * usableHeight,
  }))

  return (
    <DashboardPanel title={title} description={description}>
      {points.length === 0 ? (
        <DashboardEmpty title="No trend data yet" description="This chart will appear when marketplace activity is recorded." />
      ) : (
        <>
          <div className="mb-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{valueLabel}</span>
            <span>{formatValue(maxValue)} peak</span>
          </div>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={`${title}: ${points.map((point) => `${point.label} ${formatValue(point.value)}`).join(", ")}`}
            className="h-52 w-full overflow-visible"
          >
            {[0, 1, 2, 3].map((step) => {
              const y = margin + (step * usableHeight) / 3
              return (
                <line
                  key={step}
                  x1={margin}
                  x2={width - margin}
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-100 dark:text-white/10"
                  strokeDasharray="4 6"
                />
              )
            })}
            {coordinates.length > 1 && (
              <polyline
                points={coordinates.map((point) => `${point.x},${point.y}`).join(" ")}
                fill="none"
                stroke="currentColor"
                className="text-violet-600 dark:text-violet-300"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {coordinates.map((point) => (
              <g key={point.label}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="5"
                  fill="currentColor"
                  className="text-fuchsia-500 dark:text-fuchsia-300"
                />
                <text
                  x={point.x}
                  y={Math.max(point.y - 12, 12)}
                  textAnchor="middle"
                  className="fill-slate-600 text-[11px] dark:fill-slate-300"
                >
                  {formatValue(point.value)}
                </text>
              </g>
            ))}
          </svg>
          <div className="grid gap-1 text-center text-[11px] text-slate-500 dark:text-slate-400" style={{ gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))` }}>
            {points.map((point) => (
              <span key={point.label} className="truncate">{point.label}</span>
            ))}
          </div>
        </>
      )}
    </DashboardPanel>
  )
}

export function formatDashboardPrice(value: number): string {
  return `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(value)}`
}
