"use client";

import { motion } from "framer-motion";
import { AnswerInput } from "@/components/intake/answer-input";
import { CaseProcessing } from "@/components/intake/case-processing";
import { TrustSignal } from "@/components/intake/trust-signal";

export function QuestionCard({
  question,
  questionNumber,
  trustSignal,
  caseRead,
  proofPoint,
  reassurance,
  thinking,
  phoneMode,
  onSubmit,
}: {
  question: string;
  questionNumber: number;
  trustSignal?: string;
  caseRead?: string;
  proofPoint?: string;
  reassurance?: string;
  thinking?: boolean;
  phoneMode?: boolean;
  onSubmit: (answer: string) => void;
}) {
  const displayQuestion =
    thinking && !question ? "Reviewing your answer" : question;

  return (
    <motion.section
      key={`${questionNumber}-${question}`}
      initial={{ y: 32, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="py-10"
    >
      <CaseProcessing
        caseRead={caseRead}
        proofPoint={proofPoint}
        reassurance={reassurance}
        thinking={thinking}
      />
      {!caseRead && !proofPoint && !reassurance ? (
        <TrustSignal>{trustSignal ?? ""}</TrustSignal>
      ) : null}
      <p className="mb-5 text-xs font-semibold uppercase text-[var(--muted-dark)]">
        {phoneMode ? "Wrap-up" : `Question ${questionNumber} of ~5`}
      </p>
      <h1 className="font-display text-4xl leading-tight text-[var(--ink-dark)] text-balance sm:text-5xl">
        {displayQuestion}
        {thinking ? (
          <span className="ml-1 animate-pulse text-[var(--bronze-dark)]">▌</span>
        ) : null}
      </h1>
      {!thinking ? (
        <AnswerInput
          phoneMode={phoneMode}
          disabled={thinking}
          submitLabel={phoneMode ? "Confirm appointment" : "Continue"}
          onSubmit={onSubmit}
        />
      ) : null}
    </motion.section>
  );
}
