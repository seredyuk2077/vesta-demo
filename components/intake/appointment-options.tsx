"use client";

import type { ReservedSlot } from "@/lib/schemas";
import { cn } from "@/lib/utils";

export function AppointmentOptions({
  slot,
  onSelect,
}: {
  slot: ReservedSlot | null;
  onSelect: (slot: string) => void;
}) {
  if (!slot) return null;

  return (
    <section className="mb-8 rounded-sm border border-[var(--line-dark)] bg-[var(--bg-elev-dark)] p-4">
      <p className="mb-3 text-xs font-semibold uppercase text-[var(--bronze-dark)]">
        Morning consultation options
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {slot.options.map((option) => {
          const selected = option === slot.selected;
          return (
            <button
              type="button"
              key={option}
              onClick={() => onSelect(option)}
              className={cn(
                "rounded-sm border px-4 py-3 text-left text-sm font-semibold transition",
                selected
                  ? "border-[var(--bronze-dark)] bg-[rgba(212,165,87,0.12)] text-[var(--ink-dark)]"
                  : "border-[var(--line-dark)] text-[var(--ink-soft-dark)] hover:border-[var(--bronze-dark)]",
              )}
            >
              {option}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs leading-5 text-[var(--muted-dark)]">
        Pick the time that actually works. Daniel still receives the same
        briefing before the consultation.
      </p>
    </section>
  );
}
