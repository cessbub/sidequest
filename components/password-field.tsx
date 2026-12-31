"use client";

import { useId, useState } from "react";

// A password box with a button that shows what was typed.
export function PasswordField({
  label,
  isNew,
  value,
  onChange,
}: {
  label: string;
  isNew: boolean;
  value: string;
  onChange: (value: string) => void;
}) {
  const [isShown, setIsShown] = useState(false);
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name="password"
          type={isShown ? "text" : "password"}
          autoComplete={isNew ? "new-password" : "current-password"}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          aria-describedby={isNew ? `${id}-hint` : undefined}
          className="field pr-20"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          aria-label={isShown ? "Hide password" : "Show password"}
          aria-controls={id}
          onClick={() => setIsShown(!isShown)}
          className="absolute inset-y-0 right-1 min-w-16 cursor-pointer rounded-xl px-3 font-semibold underline underline-offset-4"
        >
          {isShown ? "Hide" : "Show"}
        </button>
      </div>
      {isNew && (
        <p id={`${id}-hint`} className="mt-1">
          At least 8 characters
        </p>
      )}
    </div>
  );
}
