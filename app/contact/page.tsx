"use client"

import { useState, type FormEvent } from "react"
import { Mail } from "lucide-react"

export default function ContactPage() {
  const [notice, setNotice] = useState("")

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const subject = String(data.get("subject") ?? "general")
    const body = `Name: ${data.get("name")}\nEmail: ${data.get("email")}\n\n${data.get("message")}`
    window.location.href = `mailto:info@bechedaw.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setNotice("Your email app should open with the message. Review and send it there.")
  }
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
              <Mail className="size-4" aria-hidden="true" />
              Contact Us
            </p>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-5xl">
              Get in Touch
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
              Have questions? Reach out to us and we&apos;ll get back to you soon.
            </p>
          </div>
        </div>

        <section className="mt-10 px-4">
          <div className="max-w-2xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2">
                  Name
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-950 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:bg-[#181321] dark:text-slate-100 dark:focus:border-violet-500 dark:focus:ring-violet-500/10"
                  placeholder="Your name"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-950 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:bg-[#181321] dark:text-slate-100 dark:focus:border-violet-500 dark:focus:ring-violet-500/10"
                  placeholder="your@email.com"
                />
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium mb-2">
                  Subject
                </label>
                <select
                  id="subject"
                  name="subject"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-950 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:bg-[#181321] dark:text-slate-100 dark:focus:border-violet-500 dark:focus:ring-violet-500/10"
                >
                  <option value="general">General Inquiry</option>
                  <option value="support">Support</option>
                  <option value="business">Business Partnership</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-950 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:bg-[#181321] dark:text-slate-100 dark:focus:border-violet-500 dark:focus:ring-violet-500/10"
                  placeholder="Your message..."
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Send Message
              </button>
              {notice && <p role="status" className="text-sm text-slate-600 dark:text-slate-300">{notice}</p>}
            </form>
          </div>
        </section>

        <section className="mt-12">
          <div className="bg-white dark:bg-[#181321] rounded-2xl p-8 mx-auto max-w-2xl">
            <h2 className="text-xl font-semibold tracking-tight mb-4">Location</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-3">
              Bechedaw.com Community Marketplace
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              Dhaka, Bangladesh
            </p>
            <div className="mt-3 flex items-center gap-3">
              <div className="size-5 text-fuchsia-500" aria-hidden="true" />
              <a href="mailto:info@bechedaw.com" className="text-slate-600 dark:text-slate-400">
                info@bechedaw.com
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
