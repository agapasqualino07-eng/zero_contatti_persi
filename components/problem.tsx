import { Section, SectionHeading } from "./section";

const stats = [
  { value: "2×", text: "Le richieste gestite entro 10 minuti hanno il doppio delle probabilità di diventare un contratto.", source: "MotorK, Italia", href: "https://motori.quotidiano.net/news/auto-digitale-raddoppia-la-velocita-relazione-cliente-concessionario.htm" },
  { value: "16,67%", text: "Delle 30 concessionarie italiane contattate in un mystery shopping, una su sei non ha mai risposto.", source: "DealerLink, 2021" },
  { value: "44,7%", text: "Dei lead di un caso pubblicato è arrivato tra le 6 e le 9 o tra le 18 e le 24, quando il banco è chiuso.", source: "AitomotiveLab, Ghiraldo & Autoin, primo semestre 2026", href: "https://www.aitomotivelab.com/en/blog" },
];

export function Problem() {
  return (
    <Section>
      <SectionHeading
        eyebrow="Il problema"
        title="Il telefono squilla quando sei in piazzale con un altro cliente."
        sub="Chi chiama la sera, la domenica o all'ora di pranzo non lascia un messaggio. Chiama la concessionaria dopo. Nessuno sa quanti sono, nemmeno tu, perché una chiamata persa non lascia traccia."
      />
      <ul className="mt-14 grid gap-5 md:grid-cols-3">
        {stats.map((s) => (
          <li key={s.value} className="flex flex-col rounded-3xl border border-line bg-card p-7 shadow-card">
            <p className="font-display text-6xl leading-none tracking-tight text-miss">{s.value}</p>
            <p className="mt-5 flex-1 leading-relaxed">{s.text}</p>
            <p className="mt-6 border-t border-line pt-4 text-sm text-muted">
              Fonte:{" "}
              {s.href ? (
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-ink">{s.source}</a>
              ) : (
                s.source
              )}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-8 max-w-3xl text-sm leading-relaxed text-muted">
        Sono dati di terzi, alcuni di fornitori di software e di mercati diversi dal tuo. Per questo si parte dall&apos;audit: si misurano i tuoi numeri, invece di prestarti quelli degli altri.
      </p>
    </Section>
  );
}
