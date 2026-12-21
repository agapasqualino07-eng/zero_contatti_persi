import { CtaLink } from "./cta-link";
import { Section, SectionHeading } from "./section";
import { formatEuro, offer } from "@/lib/site-config";

export function Pricing({ promoActive }: { promoActive: boolean }) {
  const monthsPerCar = (offer.exampleMargin / offer.monthlyPrice).toFixed(1).replace(".", ",");
  return (
    <Section id="prezzo" tone="dark">
      <SectionHeading dark eyebrow="Il prezzo" title="Un prezzo solo, scritto qui." sub="Stesso prezzo per tutti. Paghi solo dopo aver visto il report dell'audit." />

      <div className="mt-12 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl bg-card p-7 text-ink shadow-lift sm:p-9">
          {promoActive && (
            <p className="inline-block rounded-full bg-amber px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider">Condizioni di {offer.promoMonth}</p>
          )}
          <div className={`${promoActive ? "mt-6 " : ""}flex flex-wrap items-baseline gap-x-3`}>
            <p className="font-display text-7xl leading-none tracking-tight">{formatEuro(offer.monthlyPrice)}</p>
            <p className="text-xl text-muted">al mese</p>
          </div>
          <dl className="mt-8 divide-y divide-line">
            <div className="flex items-baseline justify-between gap-4 py-4">
              <dt>
                <p className="font-semibold">Setup e configurazione</p>
                <p className="text-sm text-muted">Listino, agenda, inoltro chiamate, template WhatsApp</p>
              </dt>
              {promoActive ? (
                <dd className="text-right">
                  <span className="text-muted line-through">{formatEuro(offer.setupPrice)}</span>{" "}
                  <span className="font-display text-3xl text-ok">0 €</span>
                </dd>
              ) : (
                <dd className="font-display text-3xl">{formatEuro(offer.setupPrice)}</dd>
              )}
            </div>
            {promoActive && (
              <div className="flex items-baseline justify-between gap-4 py-4">
                <dt>
                  <p className="font-semibold">Primo mese</p>
                  <p className="text-sm text-muted">Il primo canone lo paghi il mese dopo l&apos;attivazione</p>
                </dt>
                <dd className="font-display text-3xl text-ok">gratis</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between gap-4 py-4">
              <dt>
                <p className="font-semibold">Excel del parco auto</p>
                <p className="text-sm text-muted">Già configurato: lo ricevi appena chiedi l&apos;audit</p>
              </dt>
              <dd className="font-display text-3xl text-ok">in regalo</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-4">
              <dt>
                <p className="font-semibold">Audit di {offer.auditDays} giorni</p>
                <p className="text-sm text-muted">Report finale in sede</p>
              </dt>
              <dd className="font-display text-3xl text-ok">0 €</dd>
            </div>
          </dl>
          <p className="mt-3 text-sm text-muted">
            {promoActive
              ? `Valgono se chiedi l'audit entro il ${offer.promoDeadline}, anche se firmi dopo quella data. Dal ${offer.promoResume} il setup torna a ${formatEuro(offer.setupPrice)}.`
              : "Il setup lo paghi una volta sola, alla partenza del servizio. L'audit resta gratuito e senza obbligo."}
          </p>
          <div className="mt-8"><CtaLink className="w-full sm:w-auto" /></div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="rounded-3xl border border-white/15 bg-white/5 p-7">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-amber">Quanto devi recuperare</p>
            <p className="mt-4 font-display text-4xl leading-tight">1 auto ogni {monthsPerCar} mesi</p>
            <p className="mt-3 leading-relaxed text-paper/70">
              Con un margine di {formatEuro(offer.exampleMargin)} ad auto, basta questo per coprire il canone di {formatEuro(offer.monthlyPrice)}. Con il tuo margine, il calcolo qui sopra ti dà il numero esatto.
            </p>
          </div>
          <div className="flex-1 rounded-3xl border border-white/15 bg-white/5 p-7">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-amber">Pagamento annuale anticipato</p>
            <p className="mt-4 font-display text-4xl text-paper">{formatEuro(offer.annualPrice)}</p>
            <p className="mt-2 text-paper/70">per 12 mesi, invece di {formatEuro(offer.annualListPrice)}. Risparmi {formatEuro(offer.annualListPrice - offer.annualPrice)}. Scegli dopo l&apos;audit, in alternativa al canone mensile.</p>
            <p className="mt-5 border-t border-white/15 pt-4 text-sm text-paper/60">Esclusiva di zona: una concessionaria per comune, nelle città una per quartiere. Se la tua zona è libera, è riservata a te.</p>
          </div>
        </div>
      </div>
    </Section>
  );
}
