import Link from "next/link"
import { SearchIcon, SparklesIcon } from "lucide-react"

export default function AboutPage() {
  return (
    <main className="min-h-[60vh] bg-[#faf8ff] px-4 py-12 text-slate-950 dark:bg-[#090710] dark:text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#4c208f] via-[#6827b6] to-[#902bbd] px-6 py-10 text-white shadow-[0_24px_70px_rgba(76,29,149,0.2)] sm:px-10 sm:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full border-[40px] border-white/5"
          />
          <div className="relative max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90">
              <SearchIcon className="size-4" aria-hidden="true" />
              About Bechedaw
            </p>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-5xl">
              Community Marketplace for Pre-Owned Goods
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
              Bechedaw.com is a trusted platform where people in your community can buy and sell
              pre-owned products. We believe in giving items a new story while helping others find
              great value in quality-used goods.
            </p>
          </div>
        </div>

        <section className="mt-10">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">How It Works</h2>
              <ol className="list-decimal list-inside space-y-3">
                <li>
                  <strong>Register</strong> as a buyer or seller and create your account.
                </li>
                <li>
                  <strong>List your items</strong> with photos, descriptions, and fair pricing.
                </li>
                <li>
                  <strong>Buyers browse</strong> and purchase using secure payment methods.
                </li>
                <li>
                  <strong>Sellers ship</strong> items after order confirmation.
                </li>
                <li>
                  <strong>Buyers review</strong> sellers after delivery to build trust.
                </li>
              </ol>
            </div>

            <div>
              <h2 className="text-xl font-semibold tracking-tight">Our Mission</h2>
              <p className="mt-2 text-slate-600 dark:text-slate-400 leading-relaxed">
                To create a safer, simpler community marketplace where pre-owned goods find new
                homes, sellers build trust, and buyers discover quality items at fair prices. We
                strive to maintain verified sellers, moderated listings, and secure payments for
                every transaction.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold tracking-tight">Values</h2>
              <ul className="list-disc list-inside space-y-3 text-slate-600 dark:text-slate-400">
                <li>Verified sellers</li>
                <li>Moderated listings</li>
                <li>Secure payments</li>
                <li>Community reviews</li>
                <li>AI shopping assistance</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-semibold tracking-tight mb-6">Team</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="p-6 rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#181321]">
              <div className="text-4xl mb-3">👤</div>
              <h3 className="font-semibold text-slate-950">Community Team</h3>
              <p className="text-slate-500 dark:text-slate-400">Moderation & Trust</p>
            </div>
            <div className="p-6 rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#181321]">
              <div className="text-4xl mb-3">🛠️</div>
              <h3 className="font-semibold text-slate-950">Engineering Team</h3>
              <p className="text-slate-500 dark:text-slate-400">Platform & Features</p>
            </div>
            <div className="p-6 rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#181321]">
              <div className="text-4xl mb-3">🎨</div>
              <h3 className="font-semibold text-slate-950">Design Team</h3>
              <p className="text-slate-500 dark:text-slate-400">UI/UX & Branding</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
