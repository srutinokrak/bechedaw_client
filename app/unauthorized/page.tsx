import Link from "next/link"
import { ArrowLeft, ShieldAlert } from "lucide-react"

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-[#faf8ff] px-4 py-12 dark:bg-[#090710]">
      <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl dark:border-white/10 dark:bg-[#100c16]">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300">
          <ShieldAlert className="size-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold">You can’t access this dashboard</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
          Sign in with an account that has the required marketplace role, or return to browsing.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="rounded-xl bg-violet-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700">
            <ArrowLeft className="mr-2 inline size-4" aria-hidden="true" />
            Back home
          </Link>
          <Link href="/sign-in" className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5">
            Sign in
          </Link>
        </div>
      </section>
    </main>
  )
}
