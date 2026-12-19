import { Section, SectionHeading } from "./section";
import { Icon, type IconName } from "./icons";

const results: { icon: IconName; title: string; text: string }[] = [
  { icon: "phoneMissed", title: "Nessuna chiamata persa", text: "Rispondo a ogni chiamata senza risposta e a ogni messaggio WhatsApp entro 2 minuti, 7 giorni su 7." },
  { icon: "user", title: "Clienti già qualificati", text: "Scopro quale auto vuole, se ha una permuta, se serve un finanziamento e quando può venire. Il suo venditore riceve il riepilogo, non un numero da richiamare." },
  { icon: "calendar", title: "Visite già in agenda", text: "Metto l'appuntamento nell'agenda Google del suo venditore e il giorno prima mando il promemoria." },
  { icon: "message", title: "Meno rincorse", text: "Faccio al massimo 3 follow-up, solo a chi ha chiesto informazioni. Quando il suo venditore prende la chat, io taccio." },
];

const bonus: { icon: IconName; objection: string; title: string; text: string }[] = [
  { icon: "chart", objection: "«Non so se perdo davvero contatti.»", title: "Audit «Contatti persi»", text: "14 giorni gratuiti prima di comprare. Il report finale lo porto io in sede." },
  { icon: "table", objection: "«Non ho un elenco ordinato delle mie auto da dare all'assistente.»", title: "Excel del parco auto, in regalo", text: "Già configurato: stato, prezzo, km, link all'annuncio, menu a tendina e controlli. Glielo regalo appena mi chiede l'audit." },
  { icon: "users", objection: "«I miei venditori non sapranno chiudere questi clienti.»", title: "Kit venditori", text: "Le consegno script e checklist per confermare l'appuntamento e chiudere in sede." },
  { icon: "star", objection: "«Vendo, ma online la mia reputazione non cresce.»", title: "Recensioni dopo la consegna", text: "Dopo la consegna mando un messaggio automatico, senza filtri e senza incentivi." },
  { icon: "chart", objection: "«Come faccio a sapere che funziona?»", title: "Report mensile e call da 20 minuti", text: "Ogni mese le mando contatti, tempi di risposta, appuntamenti e auto vendute dichiarate, e ne parliamo in una call." },
];

export function Stack() {
  return (
    <Section>
      <SectionHeading eyebrow="Cosa ottiene" title="Le porto appuntamenti in più dai contatti che già paga." />
      <ul className="mt-12 grid gap-5 sm:grid-cols-2">
        {results.map((r) => (
          <li key={r.title} className="flex gap-5 rounded-3xl border border-line bg-card p-7 shadow-card">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-ink text-amber"><Icon name={r.icon} className="h-6 w-6" /></span>
            <div>
              <h3 className="font-display text-2xl leading-tight">{r.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{r.text}</p>
            </div>
          </li>
        ))}
      </ul>

      <h3 className="mt-20 font-display text-3xl leading-tight tracking-tight sm:text-4xl">Cinque bonus, ognuno contro un dubbio</h3>
      <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-6">
        {bonus.map((b, i) => (
          <li key={b.title} className={`${i < 3 ? "lg:col-span-2" : "lg:col-span-3"} flex flex-col rounded-3xl border border-line bg-card p-6`}>
            <Icon name={b.icon} className="h-6 w-6 text-ok" />
            <p className="mt-4 text-sm italic leading-snug text-muted">{b.objection}</p>
            <p className="mt-4 font-semibold">{b.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{b.text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
