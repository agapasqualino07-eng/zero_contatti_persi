import { Section, SectionHeading } from "./section";
import { Icon, type IconName } from "./icons";
import { offer } from "@/lib/site-config";

const phases = [
  { n: "1", title: `Audit di ${offer.auditDays} giorni`, text: "Registro i contatti che arrivano da telefono e WhatsApp, senza rispondere al posto suo. Prima firmiamo un'autorizzazione." },
  { n: "2", title: "Report in sede", text: "Le porto i numeri di persona: quanti contatti, a che ora, quanti senza risposta, tradotti in auto e in euro. Se sono bassi, ci stringiamo la mano." },
  { n: "3", title: `Attivazione in ${offer.activationDays} giorni`, text: `Se decide di partire, configuro tutto io sul suo Excel del parco auto. A lei servono circa ${offer.ownerMinutes} minuti.` },
];

const steps: { time: string; icon: IconName; title: string; text: string; miss?: boolean }[] = [
  { time: "21:04", icon: "phoneMissed", miss: true, title: "Il cliente chiama e nessuno risponde", text: "Sente un messaggio: se preme 1, gli scrivo subito su WhatsApp." },
  { time: "21:05", icon: "message", title: "Gli scrivo su WhatsApp", text: "Mi presento come assistente AI della concessionaria e chiedo per quale auto ha chiamato." },
  { time: "21:07", icon: "user", title: "Due domande, una alla volta", text: "Chiedo della permuta e del finanziamento. Se un dato manca nel listino, lo dico e passo il cliente al suo venditore." },
  { time: "21:09", icon: "calendar", title: "Fisso la visita", text: "Propongo due orari e inserisco l'appuntamento nell'agenda del suo venditore. Il giorno prima mando il promemoria." },
  { time: "21:09", icon: "hand", title: "Avviso il suo venditore", text: "Gli mando nome, telefono, auto, permuta, finanziamento e orario. Con un tap prende la chat e io mi fermo." },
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
        Cosa faccio quando un cliente chiama alle 21:04 di domenica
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
        Se il cliente non preme 1, non parte nessun messaggio e il suo venditore riceve l&apos;avviso &quot;chiamata persa da +39…&quot; per richiamare. Scrivo per primo solo a chi ha chiamato o scritto.
      </p>
    </Section>
  );
}
