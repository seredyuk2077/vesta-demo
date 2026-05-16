const testimonials = [
  {
    quote:
      "He knew the courthouse, the process, and the questions we were too overwhelmed to ask.",
    by: "M.R., DUI, 2024",
    place: "Logan Square",
  },
  {
    quote:
      "Daniel gave us a calm plan the same morning we called. That changed the whole week.",
    by: "A.K., family matter, 2023",
    place: "Lincoln Park",
  },
  {
    quote:
      "Direct, prepared, and realistic. We never felt like a file number.",
    by: "J.L., immigration, 2025",
    place: "Pilsen",
  },
];

export function Testimonials() {
  return (
    <section className="bg-[var(--ink)] py-20 text-[#FAF7F2]">
      <div className="container-vesta">
        <p className="mb-8 text-xs font-semibold uppercase text-[var(--bronze-soft)]">
          Client notes
        </p>
        <div className="grid gap-5 lg:grid-cols-3">
          {testimonials.map((item) => (
            <figure
              key={item.by}
              className="rounded-sm border border-white/10 bg-white/[0.04] p-6"
            >
              <blockquote className="font-display text-2xl leading-snug">
                “{item.quote}”
              </blockquote>
              <figcaption className="mt-8 text-sm text-[#C6BFB1]">
                <span className="font-semibold text-[#F5EFE3]">{item.by}</span>
                <span className="block pt-1">{item.place}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
