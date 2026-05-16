"use client";

import { use, useEffect } from "react";
import Link from "next/link";
import { AppointmentOptions } from "@/components/intake/appointment-options";
import { CollapsedExchange } from "@/components/intake/collapsed-exchange";
import { Confirmation } from "@/components/intake/confirmation";
import { QuestionCard } from "@/components/intake/question-card";
import { SlotReservation } from "@/components/intake/slot-reservation";
import { useIntakeStore } from "@/lib/store";

export default function IntakePage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const {
    initialize,
    exchanges,
    currentQuestion,
    currentTrustSignal,
    currentCaseRead,
    currentProofPoint,
    currentReassurance,
    status,
    reservedSlot,
    phone,
    briefing,
    answerCurrentQuestion,
    setNextQuestion,
    setStreamingDraft,
    reserveMorningSlot,
    selectSlot,
    requestPhone,
    setPhone,
    prepareBriefing,
    confirm,
  } = useIntakeStore();

  useEffect(() => {
    initialize(sessionId);
  }, [initialize, sessionId]);

  useEffect(() => {
    if (status !== "thinking") return;
    const controller = new AbortController();
    let buffer = "";
    let question = "";
    let trustSignal = "";
    let caseRead = "";
    let proofPoint = "";
    let reassurance = "";
    let shouldWrapUp = false;

    async function generate() {
      const timeout = window.setTimeout(() => controller.abort(), 20000);
      try {
        const response = await fetch("/api/next-question", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ exchanges }),
          signal: controller.signal,
        });
        if (!response.ok || !response.body) throw new Error("No stream");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split("\n\n");
          buffer = events.pop() ?? "";

          for (const rawEvent of events) {
            const eventName = rawEvent.match(/^event: (.+)$/m)?.[1];
            const data = rawEvent.match(/^data: (.+)$/m)?.[1];
            if (!eventName || !data) continue;
            const payload = JSON.parse(data) as {
              char?: string;
              shouldWrapUp?: boolean;
            };
            if (eventName === "insight" && payload.char) {
              caseRead += payload.char;
              setStreamingDraft({ caseRead });
            }
            if (eventName === "proof" && payload.char) {
              proofPoint += payload.char;
              setStreamingDraft({ proofPoint });
            }
            if (eventName === "reassurance" && payload.char) {
              reassurance += payload.char;
              setStreamingDraft({ reassurance });
            }
            if (eventName === "trust" && payload.char) {
              trustSignal += payload.char;
              setStreamingDraft({ trustSignal });
            }
            if (eventName === "question" && payload.char) {
              question += payload.char;
              setStreamingDraft({ question });
            }
            if (eventName === "done") {
              shouldWrapUp = Boolean(payload.shouldWrapUp);
            }
          }
        }

        if (exchanges.length >= 3) {
          reserveMorningSlot();
        }
        if (shouldWrapUp || exchanges.length >= 5) {
          requestPhone();
          return;
        }
        setNextQuestion({
          question:
            question ||
            "What is the most urgent thing Daniel should understand before morning?",
          trustSignal,
          caseRead,
          proofPoint,
          reassurance,
        });
      } catch {
        setNextQuestion({
          question:
            "What is the most urgent thing Daniel should understand before morning?",
          trustSignal:
            "Daniel has handled urgent overnight matters across Cook County for 18 years.",
          caseRead:
            "I have enough to preserve the urgent part: what happened tonight and why morning preparation matters.",
          proofPoint:
            "Daniel's strongest consultations start with a clean timeline, not a cold callback.",
          reassurance:
            "Keep going here; this creates the briefing Daniel sees before he contacts you.",
        });
      } finally {
        window.clearTimeout(timeout);
      }
    }

    generate();
    return () => controller.abort();
  }, [
    exchanges,
    exchanges.length,
    requestPhone,
    reserveMorningSlot,
    selectSlot,
    setNextQuestion,
    setStreamingDraft,
    status,
  ]);

  function submitAnswer(answer: string) {
    answerCurrentQuestion(answer);
  }

  async function submitPhone(answer: string) {
    setPhone(answer);
    prepareBriefing();
    try {
      const response = await fetch("/api/lawyer-briefing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exchanges, phone: answer }),
      });
      const briefing = response.ok ? await response.json() : null;
      confirm(briefing);
    } catch {
      confirm(null);
    }
  }

  if (status === "confirm") {
    return (
      <main className="dark min-h-screen bg-[var(--bg-dark)] text-[var(--ink-dark)]">
        <Confirmation slot={reservedSlot} phone={phone} briefing={briefing} />
      </main>
    );
  }

  return (
    <main className="dark min-h-screen bg-[var(--bg-dark)] pb-20 text-[var(--ink-dark)]">
      <header className="border-b border-[var(--line-dark)]">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-5">
          <Link href="/" className="font-display text-xl">
            Sullivan Law
          </Link>
          <p className="text-xs font-semibold uppercase text-[var(--muted-dark)]">
            Confidential after-hours intake
          </p>
        </div>
      </header>

      <div className="mx-auto w-full max-w-3xl px-5">
        {exchanges.map((exchange, index) => (
          <CollapsedExchange
            key={exchange.id}
            exchange={exchange}
            index={index}
          />
        ))}

        {status === "phone" ? (
          <AppointmentOptions slot={reservedSlot} onSelect={selectSlot} />
        ) : null}

        <QuestionCard
          question={currentQuestion}
          questionNumber={exchanges.length + 1}
          trustSignal={currentTrustSignal}
          caseRead={currentCaseRead}
          proofPoint={currentProofPoint}
          reassurance={currentReassurance}
          thinking={status === "thinking" || status === "briefing"}
          phoneMode={status === "phone"}
          onSubmit={status === "phone" ? submitPhone : submitAnswer}
        />
      </div>
      <SlotReservation slot={reservedSlot} onExpired={reserveMorningSlot} />
    </main>
  );
}
