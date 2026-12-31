"use client";

import { useActionState, useState } from "react";
import { signIn, signUp } from "@/app/actions/auth";
import { ActionMessage } from "@/components/action-message";
import { tryAction } from "@/lib/try-action";
import type { ActionResult } from "@/lib/types";

export function AuthForm({ mode }: { mode: "sign-up" | "sign-in" }) {
  const isSignUp = mode === "sign-up";
  const [result, formAction, isPending] = useActionState(
    (previous: ActionResult, formData: FormData) =>
      tryAction(() => (isSignUp ? signUp : signIn)(previous, formData)),
    null,
  );

  // React clears a form after its action runs. Keeping the values here means
  // people don't have to type everything again after a mistake.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    // noValidate: our own messages show instead of the browser's.
    <form action={formAction} noValidate className="mt-8 space-y-5">
      <div>
        <label htmlFor="email" className="mb-1 block font-semibold">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="field"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1 block font-semibold">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={isSignUp ? "new-password" : "current-password"}
          required
          className="field"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>

      <ActionMessage result={result} />

      <button type="submit" disabled={isPending} className="button">
        {isSignUp ? "Sign up" : "Sign in"}
      </button>
    </form>
  );
}
