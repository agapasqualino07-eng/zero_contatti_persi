import { CtaLink } from "./cta-link";
import { formatEuro, offer } from "@/lib/site-config";

export function Pricing({ promoActive }: { promoActive: boolean }) {
  return (
    <section id="prezzo" className="bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-5 py-16 lg:py-24">
        <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Un prezzo solo, scritto qui
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-paper/75">
          Stesso prezzo per tutti. Si paga solo dopo aver visto il report dell&apos;audit.
        </p>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl bg-paper p-6 text-ink sm:p-8">
            {promoActive && (
              <p className="inline-block rounded-full bg-amber px-3 py-1 text-sm font-semibold">
                Condizioni di {offer.promoMonth}
              </p>
            )}
            <div className={`${promoActive ? "mt-6 " : ""}flex flex-wrap items-baseline gap-x-3`}>
              <p className="tabular-nums text-6xl font-semibold tracking-tight">{formatEuro(offer.monthlyPrice)}</p>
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
                    <span className="tabular-nums text-2xl font-semibold text-ok">0 €</span>
                  </dd>
                ) : (
                  <dd className="text-right tabular-nums text-2xl font-semibold">{formatEuro(offer.setupPrice)}</dd>
                )}
              </div>
              {promoActive && (
                <div className="flex items-baseline justify-between gap-4 py-4">
                  <dt>
                    <p className="font-semibold">Primo mese</p>
                    <p className="text-sm text-muted">Il primo canone si paga il mese dopo l&apos;attivazione</p>
                  </dt>
                  <dd className="text-right tabular-nums text-2xl font-semibold text-ok">gratis</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between gap-4 py-4">
                <dt>
                  <p className="font-semibold">Audit di {offer.auditDays} giorni</p>
                  <p className="text-sm text-muted">Report finale in sede</p>
                </dt>
                <dd className="text-right tabular-nums text-2xl font-semibold text-ok">0 €</dd>
              </div>
            </dl>
            <p className="mt-2 text-sm text-muted">
              {promoActive
                ? `Valide per chi richiede l'audit entro il ${offer.promoDeadline}, anche se firma dopo quella data. Dal ${offer.promoResume} il setup torna a ${formatEuro(offer.setupPrice)}.`
                : "Il setup si paga una volta sola, alla partenza del servizio. L'audit resta gratuito e senza obbligo."}
            </p>
            <div className="mt-8">
              <CtaLink className="w-full sm:w-auto" />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-ink-soft p-6 sm:p-8">
            <div>
              <h3 className="text-lg font-semibold">Pagamento annuale anticipato</h3>
              <p className="mt-4 tabular-nums text-5xl font-semibold tracking-tight text-amber">{formatEuro(offer.annualPrice)}</p>
              <p className="mt-2 text-paper/75">per 12 mesi, invece di {formatEuro(offer.annualListPrice)}.</p>
              <p className="mt-4 text-paper/75">Risparmia {formatEuro(offer.annualListPrice - offer.annualPrice)}. Si sceglie dopo l&apos;audit, in alternativa al canone mensile.</p>
            </div>
            <p className="mt-8 border-t border-white/15 pt-5 text-sm text-paper/60">
              Una sola concessionaria per comune: se la sua zona è libera, la riserviamo a lei.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
