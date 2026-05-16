"use client";

import { useState } from "react";
import { ChevronDown, MessageSquareText } from "lucide-react";
import type { LawyerBriefing, ReservedSlot } from "@/lib/schemas";
import { cn } from "@/lib/utils";

export function Confirmation({
  slot,
  phone,
  briefing,
}: {
  slot: ReservedSlot | null;
  phone: string;
  briefing: LawyerBriefing | null;
}) {
  const [open, setOpen] = useState(false);
  const masked = phone.replace(/\d(?=\D*\d{2})/g, "*");
  const appointment = (slot?.selected ?? slot?.label ?? "Tomorrow, 9:00 AM")
    .replace("Tomorrow,", "tomorrow at")
    .replace("Today,", "today at");

  return (
    <section className="flex min-h-screen items-center px-6 py-16">
      <div className="mx-auto w-full max-w-2xl">
        <p className="mb-5 text-xs font-semibold uppercase text-[var(--bronze-dark)]">
          Appointment confirmed
        </p>
        <h1 className="font-display text-5xl leading-tight text-[var(--ink-dark)] text-balance sm:text-6xl">
          Daniel will see you {appointment}.
        </h1>
        <p className="mt-8 font-display text-3xl text-[var(--ink-soft-dark)]">
          {slot?.address ?? "401 W Superior St, Suite 300, Chicago, IL"}
        </p>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="mt-12 flex w-full items-center justify-between border-y border-[var(--line-dark)] py-5 text-left"
        >
          <span className="font-semibold text-[var(--ink-dark)]">
            What Daniel will know before you walk in
          </span>
          <ChevronDown
            className={cn(
              "size-5 text-[var(--bronze-dark)] transition",
              open && "rotate-180",
            )}
          />
        </button>

        <div
          className={cn(
            "grid transition-all duration-500",
            open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden">
            <div className="py-6 text-[var(--ink-soft-dark)]">
              <p className="font-semibold text-[var(--ink-dark)]">
                {briefing?.headline ?? "Daniel will receive a structured matter summary."}
              </p>
              <p className="mt-4 whitespace-pre-line leading-7">
                {briefing?.narrative ??
                  "The intake captures your timeline, who is involved, what happened tonight, and what Daniel should ask first."}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 rounded-sm border border-[var(--line-dark)] bg-[var(--bg-elev-dark)] p-5 text-[var(--ink-soft-dark)]">
          <p className="flex items-center gap-3 text-sm">
            <MessageSquareText className="size-4 text-[var(--bronze-dark)]" />
            Sent to {masked || "(312) ***-**89"}
          </p>
        </div>
      </div>
    </section>
  );
}
