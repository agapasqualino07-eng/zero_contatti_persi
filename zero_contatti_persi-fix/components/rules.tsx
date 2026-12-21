const rules = [
  ["Si presenta sempre come assistente AI", "Lo dice nel primo messaggio, come richiede l'AI Act."],
  ["STOP e PERSONA in ogni conversazione", "Il cliente ferma i messaggi o chiede un venditore quando vuole."],
  ["Prezzi solo dal suo listino", "Se un dato manca, l'assistente lo dice e passa al venditore. Non inventa."],
  ["Al massimo 3 follow-up", "Solo a chi ha chiesto informazioni, fermi alla prima risposta."],
  ["Nessuna automazione sui portali", "Non entriamo nei suoi account Subito, AutoScout24 o Automobile.it."],
  ["Dati in Europa", "Dati personali minimi e accordo GDPR (art. 28) firmato."],
];

export function Rules() {
  return (
    <section className="bg-card">
      <div className="mx-auto max-w-6xl px-5 py-16 lg:py-24">
        <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Le regole che l&apos;assistente non può rompere
        </h2>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rules.map(([t, d]) => (
            <li key={t} className="rounded-2xl border border-line bg-paper p-6">
              <p className="font-semibold">{t}</p>
              <p className="mt-2 leading-relaxed text-muted">{d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
