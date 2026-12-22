"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([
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
        { role: "assistant", content: data.reply },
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
        <section className="fixed bottom-20 right-4 z-50 flex h-[min(520px,75vh)] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border bg-white shadow-xl">
          <div className="flex items-center justify-between bg-slate-900 px-4 py-3 text-white">
            <div>
              <h3 className="font-semibold">Website Assistant</h3>
              <p className="text-xs text-slate-300">Ask us anything</p>
            </div>
            <button type="button" onClick={() => setIsOpen(false)}>
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-3">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-3 py-2 text-sm ${
                  message.role === "user"
                    ? "ml-auto bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-800"
                }`}
              >
                {message.content}
              </div>
            ))}

            {isLoading && (
              <p className="text-sm text-slate-500">উত্তর তৈরি হচ্ছে...</p>
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2 border-t p-3">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="আপনার প্রশ্ন লিখুন..."
              className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              {isLoading ? "Sending..." : "Send"}
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="fixed bottom-4 right-4 z-50 rounded-full bg-blue-600 px-5 py-3 font-medium text-white shadow-lg"
      >
        {isOpen ? "Close Chat" : "Chat with us"}
      </button>
    </>
  );
}
