'use client'
import { AuthForm, type AuthFormData } from "@/components/auth-form"
import { authClient } from "@/lib/auth-client"

export default function SignInPage() {
  const handleSignIn = async ({ email, password }: AuthFormData) => {
    const { error } = await authClient.signIn.email({
      email,
      password,
      rememberMe: true,
      callbackURL: "/",
    })

    if (error) throw error
  }

  return (
    <main className="flex min-h-[calc(100vh-18rem)] items-center justify-center bg-[#faf8ff] px-4 py-10 sm:px-6 lg:px-8">
      <AuthForm mode="signin" onSubmit={handleSignIn} />
    </main>
  )
}

