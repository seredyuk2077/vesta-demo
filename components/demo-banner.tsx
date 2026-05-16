"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";

const KEY = "vesta-demo-banner-dismissed";

export function DemoBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(window.localStorage.getItem(KEY) !== "true");
  }, []);

  if (!visible) return null;

  return (
    <div className="border-b border-[var(--line)] bg-[var(--bg-elev)] px-4 py-2 text-[var(--ink)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 text-xs font-semibold sm:flex-row sm:items-center sm:justify-between">
        <p>
          Hackathon demo — built with Gemini 2.0 Flash · Toggle the time of day
          from Sarah&apos;s POV to Daniel&apos;s POV
        </p>
        <div className="flex items-center gap-3">
          <Link className="text-[var(--bronze)] hover:text-[var(--ink)]" href="/">
            Sarah&apos;s POV
          </Link>
          <Link
            className="text-[var(--bronze)] hover:text-[var(--ink)]"
            href="/lawyer/dashboard"
          >
            Daniel&apos;s POV
          </Link>
          <button
            type="button"
            aria-label="Dismiss demo banner"
            onClick={() => {
              window.localStorage.setItem(KEY, "true");
              setVisible(false);
            }}
            className="rounded-sm p-1 text-[var(--muted-copy)] hover:text-[var(--ink)]"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
