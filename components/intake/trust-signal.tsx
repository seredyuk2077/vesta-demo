"use client";

import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";

export function TrustSignal({ children }: { children: string }) {
  if (!children) return null;
  return (
    <motion.div
      initial={{ y: 8, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="mb-8 border-l-2 border-[var(--bronze-dark)] bg-[var(--bg-elev-dark)] px-5 py-4 text-[var(--ink-soft-dark)]"
    >
      <p className="flex gap-3 text-sm leading-6">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[var(--bronze-dark)]" />
        {children}
      </p>
    </motion.div>
  );
}
