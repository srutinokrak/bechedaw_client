import { headers } from "next/headers"
import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    if (process.env.CHATBOT_REQUIRE_AUTH === "true") {
      const session = await auth.api.getSession({ headers: await headers() })
      if (!session) return NextResponse.json({ error: "Please sign in to use the assistant." }, { status: 401 })
    }
    const body = await request.json()
    const base = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/+$/, "")
    const response = await fetch(`${base}/api/assistant/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    })
    const result = await response.json()
    if (!response.ok || result.success !== true) {
      return NextResponse.json({ error: result.message || "The assistant is unavailable. Please try again." }, { status: response.ok ? 502 : response.status })
    }
    return NextResponse.json({ reply: result.reply, recommendations: result.recommendations })
  } catch {
    return NextResponse.json({ error: "The assistant is unavailable. Please try again." }, { status: 503 })
  }
}
