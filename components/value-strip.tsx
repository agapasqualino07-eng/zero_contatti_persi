import { Icon, type IconName } from "./icons";
import { offer } from "@/lib/site-config";

const levers: { icon: IconName; label: string; title: string; text: string }[] = [
  { icon: "target", label: "Risultato", title: "Nessuna chiamata persa", text: "Rispondo a ogni contatto, anche quando il banco è chiuso." },
  { icon: "shield", label: "Certezza", title: "Garanzie scritte", text: "Le scrivo nel contratto: sono cinque, e la prima vale prima ancora che lei paghi." },
  { icon: "clock", label: "Tempo", title: `Parto in ${offer.activationDays} giorni`, text: "Configuro tutto in una settimana dal giorno in cui ho listino e accessi." },
  { icon: "hand", label: "Fatica", title: `${offer.ownerMinutes} minuti suoi`, text: "Configuro io. A lei servono 30 minuti, l'Excel del parco auto e gli orari dei venditori." },
];

export function ValueStrip() {
  return (
    <div className="relative z-10 -mt-20 px-5 lg:-mt-24">
      <ul className="mx-auto grid max-w-6xl gap-px overflow-hidden rounded-3xl bg-line shadow-lift sm:grid-cols-2 lg:grid-cols-4">
        {levers.map((l) => (
          <li key={l.label} className="bg-card p-6">
            <div className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.14em] text-ok">
              <Icon name={l.icon} className="h-4 w-4" />
              {l.label}
            </div>
            <p className="mt-3 font-display text-xl leading-tight">{l.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">{l.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
