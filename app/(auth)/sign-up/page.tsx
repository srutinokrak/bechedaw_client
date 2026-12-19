"use client"
import { AuthForm, type AuthFormData } from "@/components/auth-form"
import { authClient } from "@/lib/auth-client"
import { useRouter } from "next/navigation"

const SignUpPage = () => {
  const router = useRouter()
  const handleSignUp = async (data: AuthFormData) => {
    const { error } = await authClient.signUp.email({
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role,
      ...(data.profileImage ? { profileImage: data.profileImage } : {}),
      callbackURL: "/",
    })
    if (error) throw error
    router.refresh()
    router.push("/")
  }

  return (
    <main className="flex min-h-[calc(100vh-18rem)] items-center justify-center bg-[#faf8ff] px-4 py-10 sm:px-6 lg:px-8">
      <AuthForm mode="signup" onSubmit={handleSignUp} />
    </main>
  )
}

export default SignUpPage
