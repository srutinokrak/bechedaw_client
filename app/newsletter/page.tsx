import { Mail } from "lucide-react"

export default function NewsletterPage() {
  return (
    <main className="min-h-[60vh] bg-[#faf8ff] px-4 py-12 text-slate-950 dark:bg-[#090710] dark:text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-fuchsia-50 via-violet-50 to-purple-50 px-6 py-10 text-slate-950 shadow-[0_24px_70px_rgba(217,70,239,0.1)] sm:px-10 sm:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full border-[40px] border-fuchsia-50/20"
          />
          <div className="relative max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-fuchsia-50/20 bg-fuchsia-50/10 px-3 py-1.5 text-xs font-semibold text-fuchsia-600">
              <Mail className="size-4" aria-hidden="true" />
              Newsletter
            </p>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-5xl">
              Stay Updated
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
              Get the latest listings, seller tips, and marketplace news delivered to your inbox.
            </p>
          </div>
        </div>

        <section className="mt-12">
          <div className="max-w-2xl mx-auto">
            <form className="space-y-5 bg-white dark:bg-[#181321] rounded-2xl p-8 mx-auto max-w-md">
              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  required
                  autoComplete="off"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-950 outline-none focus:border-fuchsia-500 focus:ring-4 focus:ring-fuchsia-500/10 dark:bg-[#1e293b] dark:text-slate-100 dark:focus:border-fuchsia-500 dark:focus:ring-fuchsia-500/10"
                  placeholder="your@email.com"
                />
              </div>

              <button
                type="submit"
                disabled
                className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-violet-600 px-6 py-3 text-sm font-semibold text-white opacity-60"
              >
                Subscribe
              </button>
              <p className="text-sm text-slate-500">Newsletter signup is a preview and is not active yet.</p>
            </form>
          </div>
        </section>

        <section className="mt-16">
          <div className="bg-white dark:bg-[#181321] rounded-2xl p-8 mx-auto max-w-2xl">
            <h2 className="text-xl font-semibold tracking-tight mb-4">Why Subscribe?</h2>
            <ul className="list-disc list-inside space-y-3 text-slate-600 dark:text-slate-400">
              <li>
                Receive notifications about new listings in your favorite categories
              </li>
              <li>
                Get exclusive seller tips and marketplace insights
              </li>
              <li>
                Stay informed about platform updates and features
              </li>
              <li>
                Receive community announcements and events
              </li>
            </ul>
          </div>
        </section>
      </div>
    </main>
  )
}
