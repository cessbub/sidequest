"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { CheckIcon } from "@/components/icons";

// A short confirmation at the bottom of the screen. It stays until it's
// closed, because some people need longer to read or to press Undo.
export function Toast({
  message,
  onClose,
  children,
}: {
  message: string;
  onClose: () => void;
  children?: ReactNode;
}) {
  // What was pressed is often gone by now, so focus comes here.
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), [message]);

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="status"
      className="toast on-forest flex items-center gap-3 rounded-2xl bg-forest py-2 pr-2 pl-4 text-paper"
    >
      <CheckIcon />
      <p className="mr-auto min-w-0 py-2 font-semibold break-words">{message}</p>
      {children}
      <button
        type="button"
        onClick={onClose}
        className="min-h-11 cursor-pointer rounded-xl px-3 underline underline-offset-4"
      >
        Close
      </button>
    </div>
  );
}
