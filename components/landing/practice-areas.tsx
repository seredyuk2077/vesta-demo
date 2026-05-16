import {
  Car,
  FileText,
  HeartHandshake,
  Home,
  Plane,
  Scale,
} from "lucide-react";

const areas = [
  {
    icon: Scale,
    title: "Criminal Defense",
    body: "Arrests, bond hearings, firearm allegations, and urgent charging decisions.",
  },
  {
    icon: Car,
    title: "DUI",
    body: "Traffic stops, license issues, field sobriety disputes, and first appearances.",
  },
  {
    icon: HeartHandshake,
    title: "Family Law",
    body: "Divorce, custody, emergency parenting issues, and protective orders.",
  },
  {
    icon: Plane,
    title: "Immigration",
    body: "Status questions, family petitions, removal worries, and document timelines.",
  },
  {
    icon: FileText,
    title: "Personal Injury",
    body: "Serious accidents, medical treatment timelines, and insurance communication.",
  },
  {
    icon: Home,
    title: "Estate Planning",
    body: "Wills, powers of attorney, probate questions, and family planning.",
  },
];

export function PracticeAreas() {
  return (
    <section className="container-vesta py-24">
      <div className="mb-12 max-w-2xl">
        <p className="mb-4 text-xs font-semibold uppercase text-[var(--bronze)]">
          Practice areas
        </p>
        <h2 className="font-display text-4xl leading-tight text-balance sm:text-5xl">
          Practical counsel for the legal problems that do not wait politely.
        </h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {areas.map((area) => {
          const Icon = area.icon;
          return (
            <article
              key={area.title}
              className="min-h-[188px] rounded-sm border border-[var(--line)] bg-[#FFFDF8] p-6"
            >
              <Icon className="mb-8 size-6 text-[var(--bronze)]" />
              <h3 className="font-display text-2xl">{area.title}</h3>
              <p className="mt-3 leading-7 text-[var(--ink-soft)]">
                {area.body}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
