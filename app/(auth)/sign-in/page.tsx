import { SignInForm } from "@/components/sign-in-form"

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackURL?: string | string[] }>
}) {
  const { callbackURL } = await searchParams
  return <SignInForm callbackURL={typeof callbackURL === "string" ? callbackURL : undefined} />
}

