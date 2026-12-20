"use client"

import { useRouter } from "next/navigation"
import { AuthForm, type AuthFormData } from "@/components/auth-form"
import { authClient } from "@/lib/auth-client"
import { getPostLoginDestination } from "@/lib/dashboard-navigation"

export function SignInForm({ callbackURL }: { callbackURL?: string }) {
  const router = useRouter()

  const handleSignIn = async ({ email, password }: AuthFormData) => {
    const result = await authClient.signIn.email({
      email,
      password,
      rememberMe: true,
    })

    if (result.error) throw result.error
    if (!result.data?.user) {
      throw new Error("Login succeeded, but Bechedaw could not confirm your account session.")
    }

    const destination = getPostLoginDestination(
      {
        role: result.data.user.role,
        sellerStatus: result.data.user.sellerStatus,
      },
      callbackURL,
      window.location.origin,
    )
    if (!destination) {
      throw new Error("Your account role could not be verified. Please contact an administrator.")
    }

    router.replace(destination)
    router.refresh()
  }

  return (
    <main className="flex min-h-[calc(100vh-18rem)] items-center justify-center bg-[#faf8ff] px-4 py-10 sm:px-6 lg:px-8">
      <AuthForm mode="signin" onSubmit={handleSignIn} />
    </main>
  )
}
