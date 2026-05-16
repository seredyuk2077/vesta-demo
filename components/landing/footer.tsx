export function Footer() {
  return (
    <footer className="border-t border-[var(--line)] bg-[var(--bg-elev)]">
      <div className="container-vesta grid gap-8 py-10 text-sm text-[var(--ink-soft)] md:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="font-display text-2xl text-[var(--ink)]">
            Sullivan Law
          </p>
          <p className="mt-2">401 W Superior St, Suite 300, Chicago, IL</p>
          <p className="mt-1">Admitted in Illinois. Serving Cook County.</p>
        </div>
        <p className="leading-7">
          This website is attorney advertising. Submitting information through
          this demo does not create an attorney-client relationship until a
          written agreement is signed. Confidential intake information is used
          only to prepare for consultation.
        </p>
      </div>
    </footer>
  );
}
