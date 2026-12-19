import { Section, SectionHeading } from "./section";
import { Icon, type IconName } from "./icons";
import { offer } from "@/lib/site-config";

const items: { icon: IconName; tag: string; title: string; text: string }[] = [
  {
    icon: "chart",
    tag: "Prima di pagare",
    title: "Audit gratuito: se i numeri sono bassi, finisce lì",
    text: `Per ${offer.auditDays} giorni contiamo i suoi contatti senza rispondere al posto suo. Se non ne perde abbastanza, non le vendiamo niente.`,
  },
  {
    icon: "phoneMissed",
    tag: "Garanzia di copertura",
    title: "Contatti senza risposta oltre il limite, quel mese non paga",
    text: `Ogni mese contiamo i contatti arrivati sui canali collegati e lo vede nel report. Se più del ${offer.coverageThresholdPct}% resta senza una nostra risposta, quel canone non è dovuto.`,
  },
  {
    icon: "clock",
    tag: "Garanzia di attivazione",
    title: `Attivo in ${offer.activationDays} giorni, o ogni giorno di ritardo è scalato`,
    text: `Dal giorno in cui ci consegna listino e accessi, il servizio parte entro ${offer.activationDays} giorni. Ogni giorno di ritardo viene scalato dal primo canone dovuto.`,
  },
  {
    icon: "target",
    tag: "Garanzia di risultato",
    title: "Un numero scritto, o lavoriamo gratis",
    text: "Dopo l'audit fissiamo per iscritto, sui suoi dati, quanti appuntamenti in più portiamo nei primi 60 giorni. Se non li raggiungiamo, continuiamo a lavorare senza costi finché non li raggiungiamo.",
  },
];

export function Guarantees() {
  return (
    <Section id="garanzie">
      <SectionHeading eyebrow="Le garanzie" title="Il rischio lo prendiamo noi." sub="Quattro garanzie, una dopo l'altra. Tutte vengono scritte nel contratto." />
      <ol className="mt-12 grid gap-5 md:grid-cols-2">
        {items.map((g, i) => (
          <li key={g.tag} className="rounded-3xl border border-line bg-card p-7 shadow-card sm:p-8">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-ok">{g.tag}</p>
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-ok/10 text-ok"><Icon name={g.icon} className="h-6 w-6" /></span>
            </div>
            <h3 className="mt-5 font-display text-2xl leading-tight">{g.title}</h3>
            <p className="mt-3 leading-relaxed text-muted">{g.text}</p>
            <p className="mt-5 font-mono text-xs text-muted">0{i + 1} / 04</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
