import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";
import { isSignedIn } from "@/lib/auth";
import { authNotice } from "@/lib/auth-notices";

export const metadata: Metadata = { title: "Sign in | Sidequest" };

export default async function SignInPage({
  searchParams,
}: PageProps<"/sign-in">) {
  if (await isSignedIn()) redirect("/today");
  const { notice } = await searchParams;

  return (
    <AuthPage title="Sign in">
      <AuthForm mode="sign-in" notice={authNotice(notice)} />
      <p className="mt-6">
        New here?{" "}
        <Link href="/sign-up" className="text-link">
          Sign up
        </Link>
      </p>
    </AuthPage>
  );
}
