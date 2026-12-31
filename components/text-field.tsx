"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";
import { ActionMessage } from "@/components/action-message";
import type { ActionResult } from "@/lib/types";

type Props = {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  error: ActionResult;
  hint?: ReactNode;
  // Something that sits inside the box, at its right edge.
  inside?: (id: string) => ReactNode;
  type?: string;
  autoComplete?: string;
  maxLength?: number;
  autoFocus?: boolean;
};

// A label, a box, and any problem with it right underneath.
export function TextField({
  label,
  value,
  onChange,
  error,
  hint,
  inside,
  ...input
}: Props) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  // Each failed try brings the person back to the box that needs fixing.
  useEffect(() => {
    if (error) inputRef.current?.focus();
  }, [error]);

  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          autoCapitalize={input.type ? "none" : undefined}
          spellCheck={input.type ? false : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-error ${id}-hint`}
          className={`field ${inside ? "pr-20" : ""}`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          {...input}
        />
        {inside?.(id)}
      </div>
      <ActionMessage id={`${id}-error`} result={error} />
      <div id={`${id}-hint`}>
        {hint && !error && <p className="mt-1">{hint}</p>}
      </div>
    </div>
  );
}
