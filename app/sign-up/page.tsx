import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Sign up | Sidequest" };

export default function SignUpPage() {
  return (
    <main className="mx-auto max-w-md px-5 py-6">
      <Link href="/" className="inline-block">
        <Image src="/wordmark.svg" alt="Sidequest" width={156} height={50} loading="eager" />
      </Link>
      <h1 className="mt-12 text-4xl">Sign up</h1>
      <AuthForm mode="sign-up" />
      <p className="mt-6">
        Your answers go to Google&apos;s Gemini to write your cards, and
        Sidequest doesn&apos;t keep them. Your memories don&apos;t go to Gemini.
        Cess runs Sidequest and can read them.
      </p>
      <p className="mt-4">
        Already have an account?{" "}
        <Link href="/sign-in" className="text-link">
          Sign in
        </Link>
      </p>
    </main>
  );
}
