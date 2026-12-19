import { offer } from "@/lib/site-config";

const items = [
  {
    tag: "Prima di pagare",
    title: "Audit gratuito: se i numeri sono bassi, finisce lì",
    text: `Per ${offer.auditDays} giorni contiamo i suoi contatti senza rispondere al posto suo. Se non ne perde abbastanza, non le vendiamo niente.`,
  },
  {
    tag: "Garanzia di servizio",
    title: "Sopra i 2 minuti, quel mese non paga",
    text: "Misuriamo il tempo di prima risposta su ogni contatto e lo vede nel report. Se in un mese la media supera i 2 minuti, quel canone non è dovuto.",
  },
  {
    tag: "Primo mese gratis",
    title: "Lo vede lavorare prima di pagare",
    text: "Con le condizioni di gennaio il primo canone si paga il mese dopo l'attivazione. Per un mese intero guarda il servizio funzionare sui suoi contatti.",
  },
  {
    tag: "Garanzia di risultato",
    title: "Un numero scritto, o lavoriamo gratis",
    text: "Dopo l'audit fissiamo per iscritto, sui suoi dati, quanti appuntamenti in più portiamo nei primi 60 giorni. Se non li raggiungiamo, continuiamo a lavorare senza costi finché non li raggiungiamo.",
  },
];

export function Guarantees() {
  return (
    <section id="garanzie" className="mx-auto max-w-6xl px-5 py-16 lg:py-24">
      <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        Il rischio lo prendiamo noi
      </h2>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Quattro garanzie, una dopo l&apos;altra. Tutte vengono scritte nel contratto.
      </p>
      <ol className="mt-10 grid gap-5 md:grid-cols-2">
        {items.map((g, i) => (
          <li key={g.tag} className="rounded-2xl border border-line bg-card p-6 sm:p-8">
            <p className="flex items-center gap-3 text-sm font-semibold uppercase tracking-wide text-ok">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-ok font-mono text-xs text-white">{i + 1}</span>
              {g.tag}
            </p>
            <h3 className="mt-4 text-xl font-semibold leading-snug">{g.title}</h3>
            <p className="mt-3 leading-relaxed text-muted">{g.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
