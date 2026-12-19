import { Section, SectionHeading } from "./section";
import { Icon, type IconName } from "./icons";
import { offer } from "@/lib/site-config";

const items: { icon: IconName; tag: string; title: string; text: string }[] = [
  {
    icon: "chart",
    tag: "Prima di pagare",
    title: "Audit gratuito: se i numeri sono bassi, finisce lì",
    text: `Per ${offer.auditDays} giorni si contano i tuoi contatti, senza rispondere al posto tuo. Se non ne perdi abbastanza, non ti viene venduto niente.`,
  },
  {
    icon: "phoneMissed",
    tag: "Garanzia di copertura",
    title: "Se troppi contatti restano senza risposta, quel mese non paghi",
    text: `Ogni mese contiamo i contatti arrivati sui canali collegati e lo vedi nel report. Se più del ${offer.coverageThresholdPct}% resta senza risposta, quel canone non è dovuto.`,
  },
  {
    icon: "clock",
    tag: "Garanzia di attivazione",
    title: `Attivo in ${offer.activationDays} giorni, o ogni giorno di ritardo è scalato`,
    text: `Dal giorno in cui consegni listino e accessi, il servizio parte entro ${offer.activationDays} giorni. Ogni giorno di ritardo viene scalato dal primo canone dovuto.`,
  },
  {
    icon: "target",
    tag: "Garanzia di risultato",
    title: "Un numero scritto, o si lavora gratis",
    text: "Dopo l'audit si scrive nel contratto, sui tuoi dati, quanti appuntamenti in più ricevi nei primi 60 giorni. Se non vengono raggiunti, si continua a lavorare gratis finché non lo sono.",
  },
];

export function Guarantees() {
  return (
    <Section id="garanzie">
      <SectionHeading eyebrow="Le garanzie" title="Il rischio non è tuo." sub="Cinque garanzie, una dopo l'altra. Tutte scritte nel contratto." />
      <ol className="mt-12 grid gap-5 md:grid-cols-2">
        {items.map((g, i) => (
          <li key={g.tag} className="rounded-3xl border border-line bg-card p-7 shadow-card sm:p-8">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-ok">{g.tag}</p>
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-ok/10 text-ok"><Icon name={g.icon} className="h-6 w-6" /></span>
            </div>
            <h3 className="mt-5 font-display text-2xl leading-tight">{g.title}</h3>
            <p className="mt-3 leading-relaxed text-muted">{g.text}</p>
            <p className="mt-5 font-mono text-xs text-muted">0{i + 1} / 05</p>
          </li>
        ))}
        <li className="rounded-3xl border-2 border-ok/40 bg-card p-7 shadow-card sm:p-8 md:col-span-2">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-ok">Garanzia di esclusiva</p>
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-ok/10 text-ok"><Icon name="lock" className="h-6 w-6" /></span>
          </div>
          <h3 className="mt-5 max-w-3xl font-display text-2xl leading-tight sm:text-3xl">Nella tua zona c&apos;è una sola concessionaria con il servizio: la tua.</h3>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl bg-paper p-5">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Nei comuni</p>
              <p className="mt-2 font-display text-xl leading-tight">Una concessionaria per comune</p>
            </div>
            <div className="rounded-2xl bg-paper p-5">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Nelle città</p>
              <p className="mt-2 font-display text-xl leading-tight">Una concessionaria per quartiere</p>
              <p className="mt-1 text-sm text-muted">Le zone sono definite in una mappa allegata al contratto.</p>
            </div>
            <div className="rounded-2xl bg-paper p-5">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Se arriva un concorrente</p>
              <p className="mt-2 font-display text-xl leading-tight">Prima si chiede il tuo permesso</p>
              <p className="mt-1 text-sm text-muted">Senza il tuo sì, al concorrente il servizio non viene offerto.</p>
            </div>
          </div>
          <p className="mt-5 font-mono text-xs text-muted">05 / 05</p>
        </li>
      </ol>
    </Section>
  );
}
