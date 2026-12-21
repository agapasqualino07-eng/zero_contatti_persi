const rows = [
  { k: "Configurazione", a: "La fa e la aggiorna lei", b: "La facciamo noi in 7 giorni, a lei servono 30 minuti" },
  { k: "Conoscenza del settore", a: "Istruzioni generiche, uguali per ogni attività", b: "Lavora sul suo listino: prezzi e disponibilità solo da lì" },
  { k: "Prova prima di pagare", a: "Di solito una prova gratuita di qualche settimana", b: "Audit di 14 giorni con il report dei suoi contatti persi" },
  { k: "Garanzia", a: "Di solito nessuna sul risultato", b: "Sul tempo di risposta e, dopo l'audit, sugli appuntamenti" },
  { k: "Assistenza", a: "Ticket o chat", b: "A Catania, in sede" },
];

export function Comparison() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 lg:py-24">
      <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        Software fai-da-te o servizio fatto per lei
      </h2>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Online esistono assistenti telefonici da poche decine di euro al mese. Per alcune attività vanno bene. Ecco la differenza per una concessionaria.
      </p>
      <div className="mt-10 overflow-x-auto rounded-2xl border border-line bg-card">
        <table className="w-full min-w-[640px] text-left">
          <caption className="sr-only">Confronto tra assistenti software generici e il servizio Zero contatti persi</caption>
          <thead>
            <tr className="border-b border-line text-sm">
              <th scope="col" className="p-4 font-medium text-muted"><span className="sr-only">Voce</span></th>
              <th scope="col" className="p-4 font-medium text-muted">Software generico</th>
              <th scope="col" className="bg-ink p-4 font-semibold text-paper">Zero contatti persi</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.k} className="border-b border-line last:border-0">
                <th scope="row" className="p-4 font-semibold">{r.k}</th>
                <td className="p-4 text-muted">{r.a}</td>
                <td className="bg-ok/5 p-4 font-medium">{r.b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
