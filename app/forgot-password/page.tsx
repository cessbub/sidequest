import type { Metadata } from "next";
import Link from "next/link";
import { AuthPage } from "@/components/auth-page";
import { ForgotForm } from "@/components/forgot-form";
import { authNotice } from "@/lib/auth-notices";

export const metadata: Metadata = { title: "Forgot your password? | Sidequest" };

export default async function ForgotPasswordPage({
  searchParams,
}: PageProps<"/forgot-password">) {
  const { notice } = await searchParams;

  return (
    <AuthPage title="Forgot your password?">
      <ForgotForm notice={authNotice(notice)} />
      <p className="mt-6">
        Remembered it?{" "}
        <Link href="/sign-in" className="text-link">
          Sign in
        </Link>
      </p>
    </AuthPage>
  );
}
