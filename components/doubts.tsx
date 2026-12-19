import { Section, SectionHeading } from "./section";

const phases = [
  {
    title: "Prima di comprare",
    rows: [
      ["Non so quanti contatti perdo.", "L'audit di 14 giorni li misura, gratis."],
      ["Non mi fido di un bot.", "Si presenta come assistente AI. STOP e PERSONA sono sempre attivi."],
      ["Costa troppo.", "A gennaio setup a 0 € e primo mese gratis. Il canone si ripaga con 1 auto ogni 3-4 mesi."],
    ],
  },
  {
    title: "Durante l'attivazione",
    rows: [
      ["Non ho tempo di configurare.", "Servono 30 minuti tuoi e l'Excel che ti regaliamo. Il resto lo facciamo noi in 7 giorni."],
      ["Il bot inventa i prezzi.", "Usa solo il tuo listino. Se un dato manca, passa il cliente al tuo venditore."],
      ["I venditori si sentono scavalcati.", "Quando prendono la chat, l'assistente tace. Nei portali non si entra."],
    ],
  },
  {
    title: "Dopo l'attivazione",
    rows: [
      ["Come faccio a sapere che funziona?", "Ogni mese ricevi un report e ne parliamo in una call di 20 minuti."],
      ["E se non porta appuntamenti?", "La garanzia di risultato è scritta sui numeri dell'audit."],
      ["E la privacy?", "Dati in Europa, accordo GDPR firmato, STOP in ogni conversazione."],
    ],
  },
];

export function Doubts() {
  return (
    <Section tone="white">
      <SectionHeading eyebrow="Ogni dubbio, una risposta" title="Qui trovi risposta a quello che stai pensando." />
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
