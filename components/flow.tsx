import { Section, SectionHeading } from "./section";
import { Icon, type IconName } from "./icons";
import { offer } from "@/lib/site-config";

const phases = [
  { n: "1", title: `Audit di ${offer.auditDays} giorni`, text: "Si registrano i contatti che arrivano al tuo telefono e su WhatsApp, senza rispondere al posto tuo. Prima firmi un'autorizzazione." },
  { n: "2", title: "Report in sede", text: "Ricevi i numeri di persona: quanti contatti, a che ora, quanti senza risposta, tradotti in auto e in euro. Se sono bassi, ci stringiamo la mano." },
  { n: "3", title: `Attivazione in ${offer.activationDays} giorni`, text: `Se decidi di partire, si configura tutto sul tuo Excel del parco auto. A te servono circa ${offer.ownerMinutes} minuti.` },
];

const steps: { time: string; icon: IconName; title: string; text: string; miss?: boolean }[] = [
  { time: "21:04", icon: "phoneMissed", miss: true, title: "Il cliente chiama e nessuno risponde", text: "Sente un messaggio: se preme 1, riceve subito un WhatsApp." },
  { time: "21:05", icon: "message", title: "Arriva il WhatsApp", text: "L'assistente si presenta come AI della concessionaria e chiede per quale auto ha chiamato." },
  { time: "21:07", icon: "user", title: "Due domande, una alla volta", text: "Permuta e finanziamento. Se un dato manca nel tuo listino, lo dice e passa il cliente al tuo venditore." },
  { time: "21:09", icon: "calendar", title: "La visita è fissata", text: "Propone due orari e inserisce l'appuntamento nell'agenda del tuo venditore. Il giorno prima parte il promemoria." },
  { time: "21:09", icon: "hand", title: "Il tuo venditore riceve il riepilogo", text: "Nome, telefono, auto, permuta, finanziamento e orario. Con un tap prende la chat e l'assistente tace." },
];

export function Flow() {
  return (
    <Section id="come-funziona" tone="white">
      <SectionHeading eyebrow="Come funziona" title="Dal primo giorno al primo cliente, in tre passi." />
      <ol className="mt-12 grid gap-5 md:grid-cols-3">
        {phases.map((p) => (
          <li key={p.n} className="rounded-3xl border border-line bg-paper p-7">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-ink font-display text-lg text-amber">{p.n}</span>
            <h3 className="mt-5 font-display text-2xl leading-tight">{p.title}</h3>
            <p className="mt-3 leading-relaxed text-muted">{p.text}</p>
          </li>
        ))}
      </ol>

      <h3 className="mt-24 max-w-3xl font-display text-3xl leading-tight tracking-tight text-balance sm:text-4xl">
        Cosa succede quando un tuo cliente chiama alle 21:04 di domenica
      </h3>
      <ol className="mt-10 space-y-6">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-5">
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${s.miss ? "bg-miss/10 text-miss" : "bg-ok/10 text-ok"}`}>
              <Icon name={s.icon} className="h-6 w-6" />
            </span>
            <div>
              <p className="font-mono text-xs text-muted">{s.time}</p>
              <p className="font-semibold">{s.title}</p>
              <p className="mt-1 max-w-2xl leading-relaxed text-muted">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-10 max-w-2xl rounded-2xl bg-paper p-5 text-sm leading-relaxed text-muted">
        Se il cliente non preme 1, non parte nessun messaggio e il tuo venditore riceve l&apos;avviso &quot;chiamata persa da +39…&quot; per richiamare. Il primo messaggio parte solo a chi ha chiamato o scritto.
      </p>
    </Section>
  );
}
