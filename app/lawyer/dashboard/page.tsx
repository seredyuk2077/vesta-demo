"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BriefingCard } from "@/components/lawyer/briefing-card";
import type { PersistedSession } from "@/lib/persistence";
import {
  clearDemoState,
  latestSessionId,
  loadSession,
} from "@/lib/persistence";
import type { LawyerBriefing } from "@/lib/schemas";

const sampleBriefing: LawyerBriefing = {
  headline:
    "Possible DUI-related custody issue after a late-night Chicago traffic stop.",
  urgency: "HIGH",
  urgencyRationale:
    "The client contacted the office after hours and needs direction before the morning consultation.",
  narrative: `Sarah contacted Daniel's site at 9:47 PM after her brother was stopped in Chicago and taken into custody. She is worried about what was found in the vehicle and whether the family should speak with police before counsel is present.

The intake should be verified for location, booking status, vehicle ownership, who had access to the trunk, and whether any citations or inventory forms were issued. Daniel should confirm the district, bond timing, and whether there is any immigration or employment consequence.

The client sounded anxious but organized. Start by slowing the facts down, confirming names, and making clear that Daniel needs the documents before assessing options.`,
  openingQuestions: [
    "Where is your brother being held, and has he been booked yet?",
    "Who owns the vehicle, and who had access to the trunk today?",
    "Did officers provide any citation, inventory sheet, or property receipt?",
  ],
  statuteChips: ["DUI", "Vehicle search", "Cook County", "Custody"],
  clientLanguage: "English",
};

export default function LawyerDashboard() {
  const router = useRouter();
  const [session, setSession] = useState<PersistedSession | null>(null);

  useEffect(() => {
    const id = latestSessionId();
    setSession(id ? loadSession(id) : null);
  }, []);

  function reset() {
    if (!window.confirm("Reset the Vesta demo and return to the landing page?")) {
      return;
    }
    clearDemoState();
    router.push("/");
  }

  const briefing =
    session?.briefing ?? sampleBriefing;

  return (
    <main className="min-h-screen bg-[var(--bg)] px-4 py-8 text-[var(--ink)]">
      <div className="mx-auto max-w-[420px]">
        <div className="rounded-[2rem] border border-[var(--line)] bg-[var(--ink)] p-2 shadow-2xl shadow-[#0e1a2b]/20">
          <div className="min-h-[780px] rounded-[1.55rem] bg-[var(--bg)] px-4 py-5">
            <header className="flex items-center justify-between gap-4">
              <Link href="/" className="font-display text-xl">
                Vesta
              </Link>
              <button
                type="button"
                onClick={reset}
                className="text-xs font-semibold text-[var(--muted-copy)] hover:text-[var(--ink)]"
              >
                Demo reset
              </button>
            </header>

            <section className="mt-8">
              <p className="text-xs font-semibold uppercase text-[var(--bronze)]">
                Tuesday, 7:43 AM
              </p>
              <h1 className="mt-3 font-display text-4xl leading-tight">
                Good morning, Daniel.
              </h1>
              <p className="mt-3 text-sm leading-6 text-[var(--ink-soft)]">
                {session
                  ? "1 new client overnight. 9:00 AM consultation confirmed."
                  : "No live session yet. A sample briefing is ready for the demo."}
              </p>
            </section>

            <section className="mt-7">
              <BriefingCard
                briefing={briefing}
                phone={session?.phone ?? "(312) 555-0189"}
                slot={session?.reservedSlot?.label ?? "Tomorrow, 9:00 AM"}
              />
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
