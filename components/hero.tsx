import { CtaLink } from "./cta-link";
import { ChatMock } from "./chat-mock";
import { Icon, type IconName } from "./icons";
import { offer } from "@/lib/site-config";

const chips: { icon: IconName; text: string }[] = [
  { icon: "chart", text: `Audit gratuito di ${offer.auditDays} giorni` },
  { icon: "euro", text: "Setup a 0 € a gennaio" },
  { icon: "shield", text: "Esclusiva di zona" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink text-paper">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-32 h-[34rem] w-[34rem] rounded-full bg-ok/30 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-32 h-[26rem] w-[26rem] rounded-full bg-miss/15 blur-3xl" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-5 pb-32 pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:pb-40 lg:pt-20">
        <div>
          <p className="inline-flex rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.14em] text-paper/80">
            Concessionarie e rivenditori auto · Catania
          </p>
          <h1 className="mt-6 font-display text-[2.6rem] leading-[1.04] tracking-tight text-balance sm:text-6xl lg:text-[4.25rem]">
            Ogni chiamata a cui non risponde è un cliente che chiama{" "}
            <span className="text-amber">un&apos;altra concessionaria.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-paper/75">
            {`Con il mio assistente AI rispondo ai suoi clienti entro ${offer.responseMinutes} minuti, anche la sera e la domenica: chiamate perse e messaggi WhatsApp. Poi le passo il cliente già qualificato, con la visita in agenda.`}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <CtaLink variant="bright" />
            <a href="#come-funziona" className="inline-flex min-h-14 items-center justify-center px-4 font-medium text-paper underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white">
              Vedo come funziona
            </a>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-paper/75">
            {chips.map((c) => (
              <li key={c.text} className="flex items-center gap-2">
                <Icon name={c.icon} className="h-4 w-4 text-amber" />
                {c.text}
              </li>
            ))}
          </ul>
        </div>
        <ChatMock />
      </div>
    </section>
  );
}
