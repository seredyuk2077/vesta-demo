import { CalendarCheck, ClipboardList, MessageSquareText } from "lucide-react";

const steps = [
  {
    icon: MessageSquareText,
    title: "Tell us what happened",
    body: "Use your own words. The intake adapts to the facts you share.",
  },
  {
    icon: CalendarCheck,
    title: "Get a morning appointment",
    body: "A consultation slot is reserved while Daniel is briefed.",
  },
  {
    icon: ClipboardList,
    title: "Walk in prepared",
    body: "Daniel sees the timeline, risks, and opening questions before you arrive.",
  },
];

export function HowItWorks() {
  return (
    <section className="container-vesta py-24">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <div>
          <p className="mb-4 text-xs font-semibold uppercase text-[var(--bronze)]">
            After-hours intake
          </p>
          <h2 className="font-display text-4xl leading-tight text-balance sm:text-5xl">
            Built for the moment between panic and a plan.
          </h2>
        </div>
        <div className="grid gap-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <article
                key={step.title}
                className="grid gap-5 rounded-sm border border-[var(--line)] bg-[#FFFDF8] p-6 sm:grid-cols-[56px_1fr]"
              >
                <div className="flex size-14 items-center justify-center rounded-sm bg-[var(--bg-elev)] text-[var(--bronze)]">
                  <Icon className="size-6" />
                </div>
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase text-[var(--muted-copy)]">
                    Step {index + 1}
                  </p>
                  <h3 className="font-display text-2xl">{step.title}</h3>
                  <p className="mt-2 leading-7 text-[var(--ink-soft)]">
                    {step.body}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
