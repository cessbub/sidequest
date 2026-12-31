import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";
import { SignInWithNotice } from "@/components/notice-forms";

export const metadata: Metadata = { title: "Sign in | Sidequest" };

export default function SignInPage() {
  return (
    <AuthPage title="Sign in">
      <Suspense fallback={<AuthForm mode="sign-in" />}>
        <SignInWithNotice />
      </Suspense>
      <p className="mt-6">
        New here?{" "}
        <Link href="/sign-up" className="text-link">
          Sign up
        </Link>
      </p>
    </AuthPage>
  );
}
