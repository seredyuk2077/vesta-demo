"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { ReservedSlot } from "@/lib/schemas";

function formatRemaining(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function SlotReservation({
  slot,
  onExpired,
}: {
  slot: ReservedSlot | null;
  onExpired?: () => void;
}) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const remaining = useMemo(
    () => (slot ? formatRemaining(slot.expiresAt - now) : "0:00"),
    [slot, now],
  );

  const expired = slot ? slot.expiresAt <= now : false;

  useEffect(() => {
    if (!expired || !onExpired) return;
    const timer = window.setTimeout(onExpired, 1200);
    return () => window.clearTimeout(timer);
  }, [expired, onExpired]);

  if (!slot) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line-dark)] bg-[rgba(19,28,46,0.94)] px-4 py-3 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 text-sm text-[var(--ink-soft-dark)]">
        <p>
          <span className="text-[var(--ink-dark)]">
            {expired ? "Next slot being reserved" : "1 slot reserved"}
          </span>{" "}
          · {slot.selected || slot.label} · expires in{" "}
          <span className="font-semibold text-[var(--bronze-dark)]">
            {remaining}
          </span>
        </p>
        <ArrowUpRight className="size-4 text-[var(--bronze-dark)]" />
      </div>
    </div>
  );
}
