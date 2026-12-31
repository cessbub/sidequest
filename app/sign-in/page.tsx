import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";

export const metadata: Metadata = { title: "Sign in | Sidequest" };

export default function SignInPage() {
  return (
    <AuthPage title="Sign in">
      <AuthForm mode="sign-in" />
      <p className="mt-6">
        New here?{" "}
        <Link href="/sign-up" className="text-link">
          Sign up
        </Link>
      </p>
    </AuthPage>
  );
}
