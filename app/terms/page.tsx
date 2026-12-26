import Link from "next/link"

export default function TermsPage() {
  return (
    <main className="bg-[#faf8ff] px-4 py-12 text-slate-950 dark:bg-[#090710] dark:text-white sm:px-6">
      <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#100b17] sm:p-10">
        <h1 className="text-3xl font-semibold">Terms &amp; Conditions</h1>
        <p className="mt-4 text-slate-600 dark:text-slate-300">Bechedaw is a community marketplace for pre-owned goods. The following guidance describes how marketplace participation works.</p>
        <div className="mt-8 space-y-6">
          <section><h2 className="text-xl font-semibold">Accounts</h2><p className="mt-2">Provide accurate account information and keep your account details up to date.</p></section>
          <section><h2 className="text-xl font-semibold">Selling</h2><p className="mt-2">Seller applications and new listings require administrator approval. Describe the condition, price and location of your items accurately.</p></section>
          <section><h2 className="text-xl font-semibold">Purchases and reviews</h2><p className="mt-2">Review listing details and shipping information before checkout. Once an order is delivered, the buyer can leave one review.</p></section>
          <section><h2 className="text-xl font-semibold">Questions</h2><p className="mt-2">For help with marketplace use, visit the <Link href="/contact" className="text-fuchsia-700 underline dark:text-fuchsia-300">contact page</Link>.</p></section>
        </div>
      </article>
    </main>
  )
}
