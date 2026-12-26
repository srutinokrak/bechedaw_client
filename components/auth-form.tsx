"use client"

import { useFeedbackState } from "@/components/feedback-toasts"

import { useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  Eye,
  EyeOff,
  ImageIcon,
  LockKeyhole,
  Mail,
  ShieldCheck,
  ShoppingBag,
  Store,
  UserRound,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const modes = [
  { key: "signin", label: "Sign in", href: "/sign-in" },
  { key: "signup", label: "Create account", href: "/sign-up" },
] as const

type Mode = (typeof modes)[number]["key"]

export type AuthFormData = {
  name: string
  email: string
  password: string
  profileImage?: string
  role: "user" | "seller"
}

const roleOptions: {
  value: AuthFormData["role"]
  label: string
  description: string
  icon: LucideIcon
}[] = [
  {
    value: "user",
    label: "I want to buy",
    description: "Find useful pre-loved items.",
    icon: ShoppingBag,
  },
  {
    value: "seller",
    label: "I want to sell",
    description: "Share good things with neighbors.",
    icon: Store,
  },
]

const inputClass =
  "h-12 w-full rounded-xl border border-slate-200 bg-white py-3 pr-4 pl-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"

function FieldIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <Icon
      className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
      aria-hidden="true"
    />
  )
}

export function AuthForm({
  mode,
  onSubmit,
}: {
  mode: Mode
  onSubmit?: (
    data: AuthFormData
  ) => Promise<void | { error?: { message?: string | null } }>
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useFeedbackState("error")
  const [showPassword, setShowPassword] = useState(false)
  const isSignUp = mode === "signup"

  function collectFormData(form: HTMLFormElement): AuthFormData {
    const formData = new FormData(form)
    const profileImage = formData.get("profileImage")

    return {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      profileImage:
        typeof profileImage === "string" && profileImage.trim()
          ? profileImage.trim()
          : undefined,
      role: formData.get("role") === "seller" ? "seller" : "user",
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError(null)

    const data = collectFormData(event.currentTarget)

    try {
      const result = await onSubmit?.(data)
      if (result?.error?.message) {
        setError(result.error.message)
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Something went wrong. Please try again."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section
      aria-labelledby="auth-heading"
      className="grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-white bg-white shadow-[0_32px_100px_rgba(70,34,120,0.16)] lg:grid-cols-[0.92fr_1.08fr]"
    >
      <aside className="relative isolate flex min-h-56 flex-col overflow-hidden bg-gradient-to-br from-[#4c208f] via-[#6827b6] to-[#902bbd] px-6 py-7 text-white sm:px-9 sm:py-9 lg:min-h-[690px] lg:px-11 lg:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-12 size-64 rounded-full border border-white/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-7 top-24 size-40 rounded-full bg-fuchsia-300/15 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-20 size-72 rounded-full border-[36px] border-white/5"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-16 right-12 size-4 rounded-full bg-fuchsia-200/80 shadow-[0_0_30px_rgba(255,255,255,0.8)]"
        />

        <Link
          href="/"
          aria-label="Bechedaw.com home"
          className="relative flex w-fit items-center gap-2.5"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-white/15 ring-1 ring-white/20 backdrop-blur">
            <ShoppingBag className="size-5" aria-hidden="true" />
          </span>
          <span className="text-xl font-bold tracking-tight">
            Bechedaw<span className="text-fuchsia-200">.com</span>
          </span>
        </Link>

        <div className="relative mt-8 max-w-lg sm:mt-10 lg:mt-auto lg:mb-auto lg:pt-12">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur">
            <span className="size-1.5 rounded-full bg-emerald-300" />
            A community marketplace
          </div>
          <h1 className="max-w-md text-3xl leading-tight font-semibold tracking-tight sm:text-4xl lg:text-[2.75rem]">
            {isSignUp
              ? "Good finds start with good neighbors."
              : "Welcome back to your neighborhood market."}
          </h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-white/75 sm:text-base">
            {isSignUp
              ? "Buy things you’ll love, or give your pre-loved goods a new home."
              : "Pick up where you left off and discover more value in the things people share."}
          </p>

          <div className="mt-7 hidden max-w-sm rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm sm:block">
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/15">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold">Local. Thoughtful. Trusted.</p>
                <p className="mt-1 text-xs leading-5 text-white/70">
                  A better way for communities to buy and sell pre-owned goods.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative mt-7 text-xs tracking-wide text-white/60 lg:mt-0">
          Better finds. Less waste. More community.
        </p>
      </aside>

      <div className="flex items-center px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-violet-700 uppercase">
            <span className="grid size-7 place-items-center rounded-lg bg-violet-50">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            Your Bechedaw account
          </div>

          <h2
            id="auth-heading"
            className="text-3xl font-semibold tracking-tight text-slate-950"
          >
            {isSignUp ? "Join the community" : "Sign in"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {isSignUp
              ? "Create an account to find or share your next great find."
              : "Enter your details to continue to Bechedaw."}
          </p>

          <div className="mt-7 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            {modes.map((tab) => (
              <Link
                key={tab.key}
                href={tab.href}
                aria-current={mode === tab.key ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-center text-sm font-medium transition",
                  mode === tab.key
                    ? "bg-white text-violet-800 shadow-sm"
                    : "text-slate-500 hover:text-slate-900"
                )}
              >
                {tab.label}
              </Link>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            {isSignUp && (
              <div>
                <label
                  htmlFor="name"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Full name
                </label>
                <div className="relative">
                  <FieldIcon icon={UserRound} />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    placeholder="Your name"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Email address
              </label>
              <div className="relative">
                <FieldIcon icon={Mail} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>
            </div>

            {isSignUp && (
              <div>
                <label
                  htmlFor="profileImage"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Profile image URL{" "}
                  <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <div className="relative">
                  <FieldIcon icon={ImageIcon} />
                  <input
                    id="profileImage"
                    name="profileImage"
                    type="url"
                    autoComplete="url"
                    placeholder="https://example.com/photo.jpg"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                {isSignUp && (
                  <span className="text-xs text-slate-400">
                    At least 6 characters
                  </span>
                )}
              </div>
              <div className="relative">
                <FieldIcon icon={LockKeyhole} />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  required
                  minLength={isSignUp ? 6 : undefined}
                  pattern={
                    isSignUp ? "(?=.*[a-z])(?=.*[A-Z]).{6,}" : undefined
                  }
                  title={
                    isSignUp
                      ? "Use at least 6 characters, including an uppercase and a lowercase letter."
                      : undefined
                  }
                  placeholder="Enter your password"
                  className={cn(inputClass, "pr-12")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute top-1/2 right-3.5 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-violet-700 focus-visible:outline-2 focus-visible:outline-violet-500"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {isSignUp && (
                <p className="mt-1.5 text-xs text-slate-500">
                  Include at least one uppercase and one lowercase letter.
                </p>
              )}
            </div>

            {isSignUp && (
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-slate-700">
                  How will you use Bechedaw?
                </legend>
                <div className="grid grid-cols-2 gap-3">
                  {roleOptions.map(({ value, label, description, icon: Icon }) => (
                    <label key={value} className="cursor-pointer">
                      <input
                        type="radio"
                        name="role"
                        value={value}
                        defaultChecked={value === "user"}
                        className="peer sr-only"
                      />
                      <span className="flex min-h-24 flex-col rounded-xl border border-slate-200 p-3 transition hover:border-violet-300 peer-checked:border-violet-500 peer-checked:bg-violet-50/70 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-violet-500">
                        <span className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                          <Icon className="size-4 text-violet-600" aria-hidden="true" />
                          {label}
                        </span>
                        <span className="mt-1.5 text-xs leading-4 text-slate-500">
                          {description}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Seller accounts need admin approval before listing products.
                </p>
              </fieldset>
            )}

            {error && (
              <p
                role="alert"
                aria-live="polite"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={loading}
              aria-busy={loading}
              className="mt-1 h-12 w-full rounded-xl bg-gradient-to-r from-fuchsia-600 to-violet-600 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(124,58,237,0.22)] hover:from-fuchsia-700 hover:to-violet-700"
            >
              {loading ? "Please wait..." : isSignUp ? "Create account" : "Sign in"}
              {!loading && <ArrowRight className="ml-2 size-4" aria-hidden="true" />}
            </Button>

            <p className="text-center text-xs leading-5 text-slate-500">
              Your account helps keep buying and selling organized in the Bechedaw community.
            </p>
          </form>
        </div>
      </div>
    </section>
  )
}
