import { offer } from "@/lib/site-config";

const steps = [
  { time: "21:04", title: "Il cliente chiama e nessuno risponde", text: "Sente un messaggio: premendo 1 le scriviamo subito su WhatsApp a questo numero." },
  { time: "21:05", title: "Arriva il WhatsApp", text: "L'assistente si presenta come AI della concessionaria e chiede per quale auto ha chiamato." },
  { time: "21:07", title: "Due domande, una alla volta", text: "Permuta e finanziamento. Se un dato manca nel listino, lo dice e passa il cliente al venditore." },
  { time: "21:09", title: "La visita è fissata", text: "Propone due orari e inserisce l'appuntamento nell'agenda del venditore. Il giorno prima parte un promemoria." },
  { time: "21:09", title: "Il venditore riceve il riepilogo", text: "Nome, telefono, auto, permuta, finanziamento e orario. Con un tap prende la chat e l'assistente tace." },
];

const phases = [
  { n: "1", title: `Audit di ${offer.auditDays} giorni`, text: "Registriamo i contatti che arrivano da telefono e WhatsApp, senza rispondere al posto suo. Firmiamo prima un'autorizzazione." },
  { n: "2", title: "Report in sede", text: "Quanti contatti, a che ora, quanti senza risposta, tradotti in auto e in euro. Se i numeri sono bassi, ci stringiamo la mano." },
  { n: "3", title: `Attivazione in ${offer.activationDays} giorni`, text: `Se decide di partire, configuriamo tutto noi sul suo listino. A lei servono circa ${offer.ownerMinutes} minuti.` },
];

export function Flow() {
  return (
    <section id="come-funziona" className="bg-card">
      <div className="mx-auto max-w-6xl px-5 py-16 lg:py-24">
        <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Come funziona, in tre passi
        </h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {phases.map((p) => (
            <li key={p.n} className="rounded-2xl border border-line bg-paper p-6">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-ink font-mono text-amber">{p.n}</span>
              <h3 className="mt-4 text-xl font-semibold">{p.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{p.text}</p>
            </li>
          ))}
        </ol>

        <h3 className="mt-20 max-w-3xl text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          Cosa succede a un cliente che chiama alle 21:04 di domenica
        </h3>
        <ol className="mt-8 space-y-0 border-l-2 border-line pl-6">
          {steps.map((s, i) => (
            <li key={i} className="relative pb-8 last:pb-0">
              <span className={`absolute -left-[2.2rem] top-1 h-3.5 w-3.5 rounded-full border-2 border-card ${i === 0 ? "bg-miss" : "bg-ok"}`} aria-hidden="true" />
              <p className="font-mono text-sm text-muted">{s.time}</p>
              <p className="font-semibold">{s.title}</p>
              <p className="mt-1 max-w-2xl leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-2xl rounded-xl bg-paper p-4 text-sm leading-relaxed text-muted">
          Se il cliente non preme 1, nessun messaggio parte e il venditore riceve l&apos;avviso &quot;chiamata persa da +39…&quot; per richiamare. Il primo messaggio va solo a chi ci ha chiamato o scritto.
        </p>
      </div>
    </section>
  );
}
