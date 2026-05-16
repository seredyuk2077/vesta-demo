"use client";

import { use, useEffect } from "react";
import Link from "next/link";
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
    status,
    reservedSlot,
    phone,
    briefing,
    answerCurrentQuestion,
    setNextQuestion,
    setStreamingDraft,
    reserveMorningSlot,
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
    let shouldWrapUp = false;

    async function generate() {
      const timeout = window.setTimeout(() => controller.abort(), 8000);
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
        setNextQuestion(
          question ||
            "What is the most urgent thing Daniel should understand before morning?",
          trustSignal,
        );
      } catch {
        setNextQuestion(
          "What is the most urgent thing Daniel should understand before morning?",
          "Daniel has handled urgent overnight matters across Cook County for 18 years.",
        );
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

        <QuestionCard
          question={currentQuestion}
          questionNumber={exchanges.length + 1}
          trustSignal={currentTrustSignal}
          thinking={status === "thinking" || status === "briefing"}
          phoneMode={status === "phone"}
          onSubmit={status === "phone" ? submitPhone : submitAnswer}
        />
      </div>
      <SlotReservation slot={reservedSlot} onExpired={reserveMorningSlot} />
    </main>
  );
}
