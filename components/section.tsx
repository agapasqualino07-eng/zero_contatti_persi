type Tone = "light" | "white" | "dark";

const tones: Record<Tone, string> = {
  light: "bg-paper text-ink",
  white: "bg-card text-ink",
  dark: "bg-ink text-paper",
};

export function Section({ id, tone = "light", children }: { id?: string; tone?: Tone; children: React.ReactNode }) {
  return (
    <section id={id} className={tones[tone]}>
      <div className="mx-auto max-w-6xl px-5 py-20 lg:py-28">{children}</div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, sub, dark = false }: { eyebrow: string; title: string; sub?: string; dark?: boolean }) {
  return (
    <div className="max-w-3xl">
      <p className={`font-mono text-xs font-medium uppercase tracking-[0.18em] ${dark ? "text-amber" : "text-ok"}`}>{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl leading-[1.08] tracking-tight text-balance sm:text-4xl lg:text-5xl">{title}</h2>
      {sub && <p className={`mt-5 text-lg leading-relaxed ${dark ? "text-paper/70" : "text-muted"}`}>{sub}</p>}
    </div>
  );
}
