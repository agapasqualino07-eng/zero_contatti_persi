const core = [
  "Risposta entro 2 minuti a chiamate perse e messaggi WhatsApp, 7 giorni su 7",
  "Qualifica: quale auto, permuta, finanziamento, quando può venire",
  "Appuntamento nell'agenda Google del suo venditore",
  "Avviso al venditore con riepilogo, e l'assistente tace quando prende la chat",
  "Follow-up a chi ha chiesto informazioni: al massimo 3, fermi alla prima risposta o a STOP",
];

const bonus = [
  { title: "Audit «Contatti persi»", text: "14 giorni gratuiti prima di comprare, con report finale." },
  { title: "Kit venditori", text: "Script e checklist per confermare l'appuntamento e chiudere in sede." },
  { title: "Recensioni dopo la consegna", text: "Un messaggio automatico, senza filtri e senza incentivi." },
  { title: "Report mensile e call da 20 minuti", text: "Contatti, tempi di risposta, appuntamenti e auto vendute dichiarate." },
];

export function Stack() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 lg:py-24">
      <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        Cosa ottiene
      </h2>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Non compra un software da configurare. Compra appuntamenti in più dai contatti che già paga.
      </p>
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-card p-6 sm:p-8">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">Il servizio</h3>
          <ul className="mt-5 space-y-4">
            {core.map((c) => (
              <li key={c} className="flex gap-3 leading-relaxed">
                <Check />
                {c}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-line bg-card p-6 sm:p-8">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">Inclusi nel canone</h3>
          <ul className="mt-5 space-y-5">
            {bonus.map((b) => (
              <li key={b.title} className="flex gap-3">
                <Check />
                <div>
                  <p className="font-semibold">{b.title}</p>
                  <p className="leading-relaxed text-muted">{b.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-ok">
      <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
