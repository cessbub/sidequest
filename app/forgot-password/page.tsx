import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthPage } from "@/components/auth-page";
import { ForgotForm } from "@/components/forgot-form";
import { ForgotWithNotice } from "@/components/notice-forms";

export const metadata: Metadata = { title: "Forgot your password? | Sidequest" };

export default function ForgotPasswordPage() {
  return (
    <AuthPage title="Forgot your password?">
      <Suspense fallback={<ForgotForm notice={null} />}>
        <ForgotWithNotice />
      </Suspense>
      <p className="mt-6">
        Remembered it?{" "}
        <Link href="/sign-in" className="text-link">
          Sign in
        </Link>
      </p>
    </AuthPage>
  );
}
