import { Footer } from "@/components/landing/footer";
import { Hero, LandingCTA } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { PracticeAreas } from "@/components/landing/practice-areas";
import { Testimonials } from "@/components/landing/testimonials";

export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <Hero />
      <section className="border-y border-[var(--line)] bg-[var(--bg-elev)]">
        <div className="container-vesta grid gap-6 py-6 text-center text-sm font-semibold uppercase text-[var(--ink-soft)] sm:grid-cols-3">
          <p>18 years</p>
          <p>1,400+ matters</p>
          <p>Cook County, Illinois</p>
        </div>
      </section>
      <PracticeAreas />
      <Testimonials />
      <HowItWorks />
      <section className="container-vesta py-20">
        <div className="flex flex-col items-start gap-8 border-t border-[var(--line)] pt-14 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase text-[var(--bronze)]">
              Available now
            </p>
            <h2 className="font-display text-4xl leading-tight text-balance">
              If something happened tonight, do not wait until morning to be
              heard.
            </h2>
          </div>
          <LandingCTA>Speak with Daniel now</LandingCTA>
        </div>
      </section>
      <Footer />
    </main>
  );
}
