import { CtaLink } from "./cta-link";
import { ChatMock } from "./chat-mock";
import { Icon, type IconName } from "./icons";
import { offer } from "@/lib/site-config";

const promoMonthShort = offer.promoMonth.split(" ")[0];

export function Hero({ promoActive }: { promoActive: boolean }) {
  // Il richiamo alla promo esce di scena da solo quando la promo scade.
  const chips: { icon: IconName; text: string }[] = [
    { icon: "chart", text: `Audit gratuito di ${offer.auditDays} giorni` },
    ...(promoActive ? [{ icon: "euro" as const, text: `Setup a 0 € a ${promoMonthShort}` }] : []),
    { icon: "shield", text: "Esclusiva di zona" },
  ];
  return (
    <section className="relative overflow-hidden bg-ink text-paper">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-32 h-[34rem] w-[34rem] rounded-full bg-ok/30 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-32 h-[26rem] w-[26rem] rounded-full bg-miss/15 blur-3xl" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-28 pt-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14 lg:pb-32 lg:pt-10">
        <div>
          <p className="inline-flex rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-paper/80">
            Concessionarie e rivenditori auto · Catania
          </p>
          <h1 className="mt-4 font-display text-[clamp(1.9rem,3.4vw,3.1rem)] leading-[1.08] tracking-tight text-balance">
            Ogni chiamata a cui non rispondi è un cliente che chiama{" "}
            <span className="text-amber">un&apos;altra concessionaria.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-paper/75 sm:text-lg">
            {`Ogni chiamata persa e ogni messaggio WhatsApp dei tuoi clienti ricevono risposta entro ${offer.responseMinutes} minuti, anche la sera e la domenica. Ai tuoi venditori arriva il cliente già qualificato, con la visita in agenda.`}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <CtaLink variant="bright" size="xl" />
            <a href="#come-funziona" className="inline-flex min-h-12 items-center justify-center px-2 font-medium text-paper underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white">
              Vedo come funziona
            </a>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-paper/75">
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
