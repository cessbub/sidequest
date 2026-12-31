"use client";

import { useEffect, useState } from "react";
import { Burst } from "@/components/burst";
import { Toast } from "@/components/toast";

// Says that a finished quest made it into the journal.
export function StampedToast() {
  const [isOpen, setIsOpen] = useState(true);

  // Without this, a refresh would celebrate the same stamp again.
  useEffect(() => window.history.replaceState(null, "", "/journal"), []);

  return (
    isOpen && (
      <Toast
        message="Stamped into your journal."
        onClose={() => setIsOpen(false)}
      >
        <Burst />
      </Toast>
    )
  );
}
