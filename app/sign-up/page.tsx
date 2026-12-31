import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { AuthPage } from "@/components/auth-page";

export const metadata: Metadata = { title: "Sign up | Sidequest" };

export default function SignUpPage() {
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
