"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Phone, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LandingCTA({ children }: { children: ReactNode }) {
  const router = useRouter();

  function startIntake() {
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    router.push(`/intake/${id}`);
  }

  return (
    <Button
      onClick={startIntake}
      className="h-12 rounded-sm bg-[var(--ink)] px-6 text-sm font-semibold text-white hover:bg-[var(--ink-soft)]"
    >
      {children}
      <ArrowRight className="ml-2 size-4" aria-hidden="true" />
    </Button>
  );
}

function HeroRoot() {
  useEffect(() => {
    fetch("/api/warmup", { cache: "no-store" }).catch(() => undefined);
  }, []);

  return (
    <section className="relative min-h-[88vh] overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(168,121,50,0.16),transparent_34%),linear-gradient(180deg,#FAF7F2_0%,#F2EDE4_100%)]" />
      <header className="relative z-10 border-b border-[var(--line)]">
        <div className="container-vesta flex h-20 items-center justify-between">
          <div>
            <p className="font-display text-2xl font-medium">Sullivan Law</p>
            <p className="text-xs font-semibold uppercase text-[var(--muted-copy)]">
              Daniel J. Sullivan, Esq.
            </p>
          </div>
          <div className="hidden items-center gap-8 md:flex">
            <a
              className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-soft)]"
              href="tel:+13125550198"
            >
              <Phone className="size-4" aria-hidden="true" />
              (312) 555-0198
            </a>
            <span className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
              <span className="size-2 rounded-full bg-[var(--success)] shadow-[0_0_0_6px_rgba(46,106,74,0.12)]" />
              Available 24/7
            </span>
          </div>
        </div>
      </header>

      <div className="container-vesta relative z-10 grid min-h-[calc(88vh-5rem)] items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="max-w-3xl">
          <p className="mb-5 inline-flex items-center gap-2 border-l-2 border-[var(--bronze)] pl-4 text-xs font-semibold uppercase text-[var(--ink-soft)]">
            <ShieldCheck className="size-4 text-[var(--bronze)]" />
            Chicago general practice attorney
          </p>
          <h1 className="font-display text-5xl leading-[1.05] text-balance sm:text-6xl lg:text-7xl">
            When everything&apos;s at stake, the right call matters.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--ink-soft)]">
            For 18 years, Daniel Sullivan has helped Chicago families respond
            to urgent legal moments with discipline, discretion, and a plan for
            the morning after.
          </p>
          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
            <LandingCTA>Speak with Daniel now</LandingCTA>
            <p className="text-sm text-[var(--muted-copy)]">
              Available now — confidential, no obligation.
            </p>
          </div>
        </div>

        <div className="relative mx-auto aspect-[4/5] w-full max-w-[420px] overflow-hidden rounded-sm border border-[var(--line)] bg-[linear-gradient(145deg,#0E1A2B,#2A3A52_48%,#A87932)] p-6 shadow-2xl shadow-[#0e1a2b]/15">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(250,247,242,0.3),transparent_28%)]" />
          <div className="relative flex h-full flex-col justify-between border border-white/20 p-6 text-[#FAF7F2]">
            <div>
              <p className="text-xs font-semibold uppercase text-[#E8E1D4]">
                Daniel J. Sullivan
              </p>
              <p className="mt-2 font-display text-7xl">DJS</p>
            </div>
            <div>
              <p className="text-sm leading-6 text-[#F5EFE3]">
                Criminal defense, immigration, family law, injury matters, and
                estate planning for Chicago neighborhoods.
              </p>
              <div className="mt-6 h-px w-20 bg-[#D4A557]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export const Hero = HeroRoot;
