import { Section, SectionHeading } from "./section";

const rows = [
  { k: "Configurazione", a: "La fa e la aggiorna lei", b: "La faccio io in 7 giorni, a lei servono 30 minuti" },
  { k: "Conoscenza del settore", a: "Istruzioni generiche, uguali per ogni attività", b: "Lavoro sul suo listino: prezzi e disponibilità solo da lì" },
  { k: "Prova prima di pagare", a: "Di solito una prova gratuita di qualche settimana", b: "Audit di 14 giorni con il report dei suoi contatti persi" },
  { k: "Garanzia", a: "Di solito nessuna sul risultato", b: "Garanzie scritte su copertura dei contatti, attivazione, esclusiva di zona e, dopo l'audit, appuntamenti" },
  { k: "Assistenza", a: "Ticket o chat", b: "A Catania, di persona: rispondo io" },
];

export function Comparison() {
  return (
    <Section tone="white">
      <SectionHeading eyebrow="Il confronto" title="Software fai-da-te o servizio fatto per lei." sub="Online esistono assistenti telefonici da poche decine di euro al mese. Per alcune attività vanno bene. Ecco la differenza per una concessionaria." />
      <div className="mt-12 overflow-x-auto rounded-3xl border border-line bg-card shadow-card">
        <table className="w-full min-w-[680px] text-left">
          <caption className="sr-only">Confronto tra assistenti software generici e il servizio Zero contatti persi</caption>
          <thead>
            <tr className="text-sm">
              <th scope="col" className="p-5"><span className="sr-only">Voce</span></th>
              <th scope="col" className="p-5 font-medium text-muted">Software generico</th>
              <th scope="col" className="bg-ink p-5 font-display text-lg font-normal text-paper">Zero contatti persi</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.k} className="border-t border-line">
                <th scope="row" className="p-5 font-semibold">{r.k}</th>
                <td className="p-5 text-muted">{r.a}</td>
                <td className="bg-ok/5 p-5 font-medium">{r.b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
