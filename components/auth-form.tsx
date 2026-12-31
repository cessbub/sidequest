"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { signIn, signUp } from "@/app/actions/auth";

export function AuthForm({ mode }: { mode: "sign-up" | "sign-in" }) {
  const isSignUp = mode === "sign-up";
  const [result, formAction, isPending] = useActionState(
    isSignUp ? signUp : signIn,
    null,
  );

  // React clears a form after its action runs. Keeping the values here means
  // people don't have to type everything again after a mistake.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adult, setAdult] = useState(false);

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

      {isSignUp && (
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input
            name="adult"
            type="checkbox"
            required
            className="size-5 accent-forest"
            checked={adult}
            onChange={(event) => setAdult(event.target.checked)}
          />
          I&apos;m 18 or older.
        </label>
      )}

      <div role="alert">
        {result && (
          <p className="border-l-4 border-guava pl-3 font-semibold">
            {result.message}{" "}
            {result.link && (
              <Link href={result.link.href} className="underline">
                {result.link.label}
              </Link>
            )}
          </p>
        )}
      </div>

      <button type="submit" disabled={isPending} className="button">
        {isSignUp ? "Sign up" : "Sign in"}
      </button>
    </form>
  );
}
