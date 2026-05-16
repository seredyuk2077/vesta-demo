"use client";

import { useState } from "react";
import { CalendarClock, ChevronDown, FileText, Languages, Phone } from "lucide-react";
import type { LawyerBriefing } from "@/lib/schemas";
import { cn } from "@/lib/utils";

export function BriefingCard({
  briefing,
  phone,
  slot,
}: {
  briefing: LawyerBriefing;
  phone: string;
  slot: string;
}) {
  const [open, setOpen] = useState(true);
  const urgencyClass =
    briefing.urgency === "HIGH"
      ? "bg-[#8F2F2F]/10 text-[#8F2F2F]"
      : briefing.urgency === "MEDIUM"
        ? "bg-[var(--bronze)]/15 text-[var(--bronze)]"
        : "bg-[var(--success)]/10 text-[var(--success)]";

  return (
    <article className="rounded-sm border border-[var(--line)] bg-[#FFFDF8]">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-start justify-between gap-4 p-5 text-left"
      >
        <div>
          <span
            className={cn(
              "mb-3 inline-flex rounded-sm px-2 py-1 text-xs font-semibold",
              urgencyClass,
            )}
          >
            {briefing.urgency}
          </span>
          <h2 className="font-display text-2xl leading-tight">
            {briefing.headline}
          </h2>
          <p className="mt-3 text-sm leading-6 text-[var(--ink-soft)]">
            {briefing.urgencyRationale}
          </p>
        </div>
        <ChevronDown
          className={cn(
            "mt-1 size-5 shrink-0 text-[var(--bronze)] transition",
            open && "rotate-180",
          )}
        />
      </button>

      <div
        className={cn(
          "grid transition-all duration-500",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <div className="border-t border-[var(--line)] px-5 py-5">
            <div className="grid gap-3 text-sm text-[var(--ink-soft)]">
              <p className="flex items-center gap-2">
                <CalendarClock className="size-4 text-[var(--bronze)]" />
                {slot}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="size-4 text-[var(--bronze)]" />
                {phone || "(312) 555-0189"}
              </p>
              <p className="flex items-center gap-2">
                <Languages className="size-4 text-[var(--bronze)]" />
                {briefing.clientLanguage}
              </p>
            </div>

            <div className="mt-6 whitespace-pre-line text-sm leading-7 text-[var(--ink-soft)]">
              {briefing.narrative}
            </div>

            <div className="mt-6">
              <p className="mb-3 text-xs font-semibold uppercase text-[var(--muted-copy)]">
                Suggested opening questions
              </p>
              <ul className="space-y-3">
                {briefing.openingQuestions.map((question) => (
                  <li
                    key={question}
                    className="border-l-2 border-[var(--bronze)] pl-3 text-sm leading-6"
                  >
                    {question}
                  </li>
                ))}
              </ul>
            </div>

            {briefing.statuteChips.length ? (
              <div className="mt-6 flex flex-wrap gap-2">
                {briefing.statuteChips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-sm border border-[var(--line)] bg-[var(--bg-elev)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-soft)]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            ) : null}

            <button
              type="button"
              className="mt-7 flex items-center gap-2 text-sm font-semibold text-[var(--bronze)]"
            >
              <FileText className="size-4" />
              Open intake transcript
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
