import Link from "next/link"

const questions = [
  ["How do I find a product?", "Browse listings or use the category, condition, location and price filters."],
  ["How do I sell an item?", "Register or sign in, submit a seller application and wait for approval. Approved sellers can create listings from their dashboard."],
  ["Where can I see my orders?", "Open your dashboard and select My orders or My purchases to see payment and delivery status."],
  ["When can I leave a review?", "After marking a shipped order as delivered, you can submit one review for that order."],
]

export default function HelpPage() {
  return (
    <main className="bg-[#faf8ff] px-4 py-12 text-slate-950 dark:bg-[#090710] dark:text-white sm:px-6">
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#100b17] sm:p-10">
        <h1 className="text-3xl font-semibold">Help Center</h1>
        <div className="mt-6 space-y-4">
          {questions.map(([question, answer]) => <details key={question} className="rounded-xl border border-slate-200 p-4 dark:border-white/10">
            <summary className="cursor-pointer font-medium">{question}</summary>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{answer}</p>
          </details>)}
        </div>
        <Link href="/contact" className="mt-6 inline-block text-sm font-semibold text-fuchsia-700 underline dark:text-fuchsia-300">Contact us</Link>
      </div>
    </main>
  )
}
