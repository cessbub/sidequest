import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";
import { isSignedIn } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign up | Sidequest" };

export default async function SignUpPage() {
  if (await isSignedIn()) redirect("/today");

  return (
    <AuthPage title="Sign up">
      <AuthForm mode="sign-up" />
      <p className="mt-6">
        Already have an account?{" "}
        <Link href="/sign-in" className="text-link">
          Sign in
        </Link>
      </p>
    </AuthPage>
  );
}
