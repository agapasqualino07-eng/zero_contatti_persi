import { formatEuro, offer } from "@/lib/site-config";

const monthLabel = offer.promoMonth.charAt(0).toUpperCase() + offer.promoMonth.slice(1);

/** Va montata solo mentre la promo è valida (vedi isPromoActive in app/page.tsx). */
export function PromoBar() {
  return (
    <div className="bg-amber px-5 py-1.5 text-center text-[13px] font-medium text-ink">
      <strong className="font-bold">{monthLabel}.</strong>{" "}
      Se chiedi l&apos;audit entro il {offer.promoDeadline}, non paghi il setup da {formatEuro(offer.setupPrice)} e il primo mese è gratis.
    </div>
  );
}
