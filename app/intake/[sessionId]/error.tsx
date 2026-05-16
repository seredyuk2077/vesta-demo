"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function IntakeError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="dark flex min-h-screen items-center justify-center bg-[var(--bg-dark)] px-6 text-[var(--ink-dark)]">
      <section className="max-w-xl">
        <p className="mb-4 text-xs font-semibold uppercase text-[var(--bronze-dark)]">
          Intake still available
        </p>
        <h1 className="font-display text-5xl leading-tight">
          Daniel&apos;s office is still holding the morning slot.
        </h1>
        <p className="mt-5 leading-7 text-[var(--ink-soft-dark)]">
          The live intake hit a temporary issue. You can retry the current step
          or return to the attorney site without losing the demo flow.
        </p>
        <div className="mt-8 flex gap-3">
          <Button
            onClick={reset}
            className="rounded-sm bg-[var(--bronze-dark)] text-[var(--bg-dark)] hover:bg-[#E0B868]"
          >
            Retry
          </Button>
          <Link
            href="/"
            className="inline-flex h-8 items-center rounded-sm border border-[var(--line-dark)] px-3 text-sm font-medium"
          >
            Return to site
          </Link>
        </div>
      </section>
    </main>
  );
}
