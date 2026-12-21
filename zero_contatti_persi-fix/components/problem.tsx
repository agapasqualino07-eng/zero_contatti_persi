const stats = [
  {
    value: "2×",
    text: "Le richieste gestite entro 10 minuti hanno il doppio delle probabilità di diventare un contratto.",
    source: "MotorK, Italia",
    href: "https://motori.quotidiano.net/news/auto-digitale-raddoppia-la-velocita-relazione-cliente-concessionario.htm",
  },
  {
    value: "16,67%",
    text: "Delle 30 concessionarie italiane contattate in un mystery shopping, una su sei non ha mai risposto.",
    source: "DealerLink, 2021",
  },
  {
    value: "44,7%",
    text: "Dei lead di un caso pubblicato è arrivato tra le 6 e le 9 o tra le 18 e le 24, quando il banco è chiuso.",
    source: "AitomotiveLab, Ghiraldo & Autoin, primo semestre 2026",
    href: "https://www.aitomotivelab.com/en/blog",
  },
];

export function Problem() {
  return (
    <section className="bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-5 py-16 lg:py-24">
        <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Il telefono squilla quando lei è in piazzale con un altro cliente.
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-paper/75">
          Chi chiama la sera, la domenica o all&apos;ora di pranzo non lascia un messaggio. Chiama la concessionaria dopo. Nessuno sa quanti sono, nemmeno lei, perché una chiamata persa non lascia traccia.
        </p>
        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {stats.map((s) => (
            <li key={s.value} className="flex flex-col rounded-2xl border border-white/10 bg-ink-soft p-6">
              <p className="tabular-nums text-5xl font-semibold tracking-tight text-amber">{s.value}</p>
              <p className="mt-4 flex-1 leading-relaxed">{s.text}</p>
              <p className="mt-5 text-sm text-paper/60">
                Fonte:{" "}
                {s.href ? (
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-paper">
                    {s.source}
                  </a>
                ) : (
                  s.source
                )}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-3xl text-sm leading-relaxed text-paper/60">
          Sono dati di terzi, alcuni di fornitori di software e di mercati diversi dal suo. Per questo il primo passo è l&apos;audit: misura i suoi numeri invece di prestarglieli.
        </p>
      </div>
    </section>
  );
}
