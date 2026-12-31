import type { ComponentProps } from "react";

// A button that sends a form. While it works it says so, shows a spinner and
// can't be pressed twice.
export function SubmitButton({
  isPending,
  pendingLabel,
  disabled = false,
  className = "button",
  children,
  ...props
}: ComponentProps<"button"> & { isPending: boolean; pendingLabel: string }) {
  return (
    <button
      type="submit"
      disabled={isPending || disabled}
      aria-busy={isPending}
      className={className}
      {...props}
    >
      {isPending ? pendingLabel : children}
    </button>
  );
}
