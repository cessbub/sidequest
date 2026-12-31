import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthPage } from "@/components/auth-page";
import { ResetForm } from "@/components/reset-form";
import { isSignedIn } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Choose a new password | Sidequest",
};

export default async function ResetPasswordPage() {
  // The link in the email signs the person in before it leads here.
  if (!(await isSignedIn())) redirect("/forgot-password?notice=reset-link");

  return (
    <AuthPage title="Choose a new password">
      <ResetForm />
    </AuthPage>
  );
}
