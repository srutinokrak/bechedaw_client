"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

type Recommendation = {
  _id: string;
  title: string;
  price: number;
  condition: string;
  location: string;
  categoryName: string | null;
};
type ChatMessage = { role: string; content: string; recommendations?: Recommendation[] };

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "হ্যালো! আমাদের website সম্পর্কে কী জানতে চান?",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // নতুন message এলে chat window-এর সর্বশেষ message-এ scroll করবে
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);
const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();

    const text = input.trim();

    if (!text || isLoading) return;

    const nextMessages = [
      ...messages,
      { role: "user", content: text },
    ];

    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Request failed");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: data.reply, recommendations: Array.isArray(data.recommendations) ? data.recommendations : [] },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "দুঃখিত, request পাঠানো যায়নি। আবার চেষ্টা করুন।"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {isOpen && (
        <section aria-label="Bechedaw Assistant" className="fixed bottom-20 right-4 z-50 flex h-[min(520px,75vh)] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-violet-200 bg-white text-slate-900 shadow-xl dark:border-violet-400/25 dark:bg-[#100b17] dark:text-slate-100">
          <div className="flex items-center justify-between bg-gradient-to-r from-violet-800 to-fuchsia-700 px-4 py-3 text-white">
            <div>
              <h3 className="font-semibold">Bechedaw Assistant</h3>
              <p className="text-xs text-violet-100">Ask us anything</p>
            </div>
            <button type="button" aria-label="Close chat" onClick={() => setIsOpen(false)} className="rounded-md px-2 py-1 hover:bg-white/15">
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-3">
            {messages.map((message, index) => (
              <div key={index}>
              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-3 py-2 text-sm ${
                  message.role === "user"
                    ? "ml-auto bg-violet-700 text-white dark:bg-violet-700"
                    : "bg-violet-50 text-slate-800 dark:bg-[#282035] dark:text-slate-100"
                }`}
              >
                {message.content}
              </div>
              {message.recommendations?.map((item) => (
                <Link key={item._id} href={`/listings/${encodeURIComponent(item._id)}`} className="mt-2 block rounded-xl border border-violet-200 p-3 text-sm text-slate-800 hover:bg-violet-50 dark:border-violet-400/25 dark:text-slate-100 dark:hover:bg-white/5">
                  <span className="block font-semibold">{item.title}</span>
                  {item.categoryName && <span className="block text-xs text-slate-600 dark:text-slate-300">{item.categoryName}</span>}
                  <span>৳{item.price.toLocaleString()} · {item.condition} · {item.location}</span>
                  <span className="mt-1 block text-violet-700 dark:text-violet-300">View listing</span>
                </Link>
              ))}
              </div>
            ))}

            {isLoading && (
              <p role="status" className="text-sm text-slate-600 dark:text-slate-300">উত্তর তৈরি হচ্ছে...</p>
            )}

            {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2 border-t border-violet-100 p-3 dark:border-white/10">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="আপনার প্রশ্ন লিখুন..."
              aria-label="Chat message"
              className="min-w-0 flex-1 rounded-lg border border-violet-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-violet-500 dark:border-violet-400/25 dark:bg-[#1c1626] dark:text-slate-100 dark:placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="rounded-lg bg-violet-700 px-4 py-2 text-sm font-medium text-white hover:bg-violet-600 disabled:opacity-50"
            >
              {isLoading ? "Sending..." : "Send"}
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        className="fixed bottom-4 right-4 z-50 rounded-full bg-gradient-to-r from-violet-700 to-fuchsia-700 px-5 py-3 font-medium text-white shadow-lg hover:from-violet-600 hover:to-fuchsia-600"
      >
        {isOpen ? "Close Chat" : "Chat with us"}
      </button>
    </>
  );
}
