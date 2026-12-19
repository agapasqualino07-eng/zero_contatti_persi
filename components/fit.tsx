import { Section, SectionHeading } from "./section";
import { Icon } from "./icons";

const yes = [
  "Ricevi almeno 40-60 contatti al mese tra telefono, WhatsApp, portali e sito",
  "La sera, la domenica o a pranzo qualche chiamata resta senza risposta",
  "Vuoi che i tuoi venditori ricevano clienti già qualificati, con un riepilogo",
];
const no = [
  "Rispondi già a tutti entro pochi minuti, anche la sera e la domenica",
  "Ricevi meno di 40 contatti al mese",
  "Cerchi un software da configurare e gestire da solo",
];

export function Fit() {
  return (
    <Section>
      <SectionHeading eyebrow="Per chi è" title="Per chi è, e per chi no." sub="Preferisco dirtelo subito: se non perdi contatti, l'audit lo dimostra e tu non spendi nulla." />
      <div className="mt-12 grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl border-2 border-ok/30 bg-card p-7 sm:p-8">
          <h3 className="font-display text-2xl text-ok">Fa per te se</h3>
          <ul className="mt-5 space-y-4 leading-relaxed">
            {yes.map((t) => <li key={t} className="flex gap-3"><Icon name="check" className="mt-1 h-5 w-5 shrink-0 text-ok" />{t}</li>)}
          </ul>
        </div>
        <div className="rounded-3xl border border-line bg-card p-7 sm:p-8">
          <h3 className="font-display text-2xl text-miss">Non fa per te se</h3>
          <ul className="mt-5 space-y-4 leading-relaxed">
            {no.map((t) => <li key={t} className="flex gap-3"><span aria-hidden="true" className="mt-0.5 w-5 shrink-0 text-center text-lg font-bold leading-none text-miss">×</span>{t}</li>)}
          </ul>
        </div>
      </div>
    </Section>
  );
}
