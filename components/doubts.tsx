import { Section, SectionHeading } from "./section";

const phases = [
  {
    title: "Prima di comprare",
    rows: [
      ["Non so quanti contatti perdo.", "Con l'audit di 14 giorni li misuro io, gratis."],
      ["Non mi fido di un bot.", "Mi presento come assistente AI. STOP e PERSONA funzionano sempre."],
      ["Costa troppo.", "A gennaio setup a 0 € e primo mese gratis. Il canone si ripaga con 1 auto ogni 3-4 mesi."],
    ],
  },
  {
    title: "Durante l'attivazione",
    rows: [
      ["Non ho tempo di configurare.", "Mi servono 30 minuti tuoi e l'Excel che ti regalo. Il resto lo faccio io in 7 giorni."],
      ["Il bot inventa i prezzi.", "Uso solo il tuo listino. Se un dato manca, passo il cliente al tuo venditore."],
      ["I venditori si sentono scavalcati.", "Quando prendono la chat, io mi fermo. E non entro nei portali."],
    ],
  },
  {
    title: "Dopo l'attivazione",
    rows: [
      ["Come faccio a sapere che funziona?", "Ogni mese ti mando un report e ne parliamo in una call di 20 minuti."],
      ["E se non porta appuntamenti?", "La garanzia di risultato la scrivo sui numeri dell'audit."],
      ["E la privacy?", "Tengo i dati in Europa, firmo l'accordo GDPR e in ogni conversazione c'è STOP."],
    ],
  },
];

export function Doubts() {
  return (
    <Section tone="white">
      <SectionHeading eyebrow="Ogni dubbio, una risposta" title="Ho già pensato a quello che stai pensando." />
      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {phases.map((p) => (
          <div key={p.title} className="rounded-3xl border border-line bg-paper p-7">
            <h3 className="font-display text-2xl">{p.title}</h3>
            <ul className="mt-6 space-y-6">
              {p.rows.map(([q, a]) => (
                <li key={q}>
                  <p className="text-sm italic text-muted">{q}</p>
                  <p className="mt-1.5 font-medium leading-snug">{a}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
