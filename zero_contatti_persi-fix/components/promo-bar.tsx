import { formatEuro, offer } from "@/lib/site-config";

const monthLabel = offer.promoMonth.charAt(0).toUpperCase() + offer.promoMonth.slice(1);

/** Va montata solo mentre la promo è valida (vedi isPromoActive in app/page.tsx). */
export function PromoBar() {
  return (
    <div className="bg-ink px-5 py-2.5 text-center text-sm text-paper">
      <strong className="font-semibold text-amber">{monthLabel}.</strong>{" "}
      Chi richiede l&apos;audit entro il {offer.promoDeadline} non paga il setup da {formatEuro(offer.setupPrice)} e ha il primo mese gratis.
    </div>
  );
}
