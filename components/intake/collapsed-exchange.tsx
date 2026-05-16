"use client";

import { motion } from "framer-motion";
import type { Exchange } from "@/lib/schemas";

export function CollapsedExchange({
  exchange,
  index,
}: {
  exchange: Exchange;
  index: number;
}) {
  return (
    <motion.article
      initial={{ y: 18, opacity: 0, scale: 0.98 }}
      animate={{ y: 0, opacity: 0.62, scale: 0.96 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="border-b border-[var(--line-dark)] py-5"
    >
      <p className="text-xs font-semibold uppercase text-[var(--muted-dark)]">
        Question {index + 1}
      </p>
      <p className="mt-2 line-clamp-1 text-sm text-[var(--ink-soft-dark)]">
        {exchange.question}
      </p>
      <p className="mt-2 line-clamp-2 text-base text-[var(--ink-dark)]">
        {exchange.answer}
      </p>
    </motion.article>
  );
}
