const yes = [
  "Riceve almeno 40-60 contatti al mese tra telefono, WhatsApp, portali e sito",
  "La sera, la domenica o a pranzo qualche chiamata resta senza risposta",
  "Vuole che i venditori ricevano clienti già qualificati, con un riepilogo",
];
const no = [
  "Risponde già a tutti entro pochi minuti, anche la sera e la domenica",
  "Riceve meno di 40 contatti al mese",
  "Cerca un software da configurare e gestire da solo",
];

export function Fit() {
  return (
    <section className="bg-card">
      <div className="mx-auto max-w-6xl px-5 py-16 lg:py-24">
        <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Per chi è, e per chi no
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Preferiamo dirlo subito: se non perde contatti, l&apos;audit lo dimostra e non spende nulla.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-ok/30 bg-paper p-6 sm:p-8">
            <h3 className="font-semibold text-ok">Fa per lei se</h3>
            <ul className="mt-4 space-y-3 leading-relaxed">
              {yes.map((t) => <li key={t} className="flex gap-3"><span aria-hidden="true" className="text-ok">+</span>{t}</li>)}
            </ul>
          </div>
          <div className="rounded-2xl border border-line bg-paper p-6 sm:p-8">
            <h3 className="font-semibold text-miss">Non fa per lei se</h3>
            <ul className="mt-4 space-y-3 leading-relaxed">
              {no.map((t) => <li key={t} className="flex gap-3"><span aria-hidden="true" className="text-miss">−</span>{t}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
