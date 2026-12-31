import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Sign in | Sidequest" };

export default function SignInPage() {
  return (
    <main className="mx-auto max-w-md px-5 py-6">
      <Link href="/" className="inline-block">
        <Image src="/wordmark.svg" alt="Sidequest" width={156} height={50} loading="eager" />
      </Link>
      <h1 className="mt-12 text-4xl">Sign in</h1>
      <AuthForm mode="sign-in" />
      <p className="mt-6">
        New here?{" "}
        <Link href="/sign-up" className="text-link">
          Sign up
        </Link>
      </p>
    </main>
  );
}
