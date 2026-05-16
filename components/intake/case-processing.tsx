"use client";

import { motion } from "framer-motion";
import { CheckCircle2, FileSearch, Scale, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const rows = [
  {
    key: "caseRead",
    label: "Reading the situation",
    icon: FileSearch,
    pending: "Parsing what happened and what Daniel needs first.",
  },
  {
    key: "proofPoint",
    label: "Matching Daniel's experience",
    icon: Scale,
    pending: "Checking for a similar Cook County pattern.",
  },
  {
    key: "reassurance",
    label: "Securing the handoff",
    icon: ShieldCheck,
    pending: "Preparing a clear next step before morning.",
  },
] as const;

export function CaseProcessing({
  caseRead,
  proofPoint,
  reassurance,
  thinking,
}: {
  caseRead?: string;
  proofPoint?: string;
  reassurance?: string;
  thinking?: boolean;
}) {
  const values = { caseRead, proofPoint, reassurance };
  const hasContent = Boolean(caseRead || proofPoint || reassurance || thinking);
  if (!hasContent) return null;

  return (
    <motion.div
      initial={{ y: 10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="mb-8 rounded-sm border border-[var(--line-dark)] bg-[linear-gradient(180deg,rgba(19,28,46,0.96),rgba(11,18,32,0.88))] p-4"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-xs font-semibold uppercase text-[var(--bronze-dark)]">
          Case processing
        </p>
        {thinking ? (
          <span className="text-xs text-[var(--muted-dark)]">
            Daniel&apos;s intake profile is being prepared
          </span>
        ) : null}
      </div>
      <div className="space-y-3">
        {rows.map((row) => {
          const Icon = row.icon;
          const value = values[row.key];
          const done = Boolean(value);
          return (
            <div
              key={row.key}
              className={cn(
                "grid gap-3 rounded-sm border p-3 sm:grid-cols-[32px_1fr]",
                done
                  ? "border-[rgba(212,165,87,0.35)] bg-[rgba(212,165,87,0.06)]"
                  : "border-[var(--line-dark)] bg-[rgba(255,255,255,0.02)]",
              )}
            >
              <div className="flex size-8 items-center justify-center text-[var(--bronze-dark)]">
                {done ? (
                  <CheckCircle2 className="size-5" />
                ) : (
                  <Icon className="size-5 animate-pulse" />
                )}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-[var(--muted-dark)]">
                  {row.label}
                </p>
                <p className="mt-1 text-sm leading-6 text-[var(--ink-soft-dark)]">
                  {value || row.pending}
                  {thinking && !value ? (
                    <span className="ml-1 animate-pulse text-[var(--bronze-dark)]">
                      ▌
                    </span>
                  ) : null}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
