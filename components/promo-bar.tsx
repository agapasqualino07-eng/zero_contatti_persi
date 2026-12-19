import { offer } from "@/lib/site-config";

export function PromoBar() {
  return (
    <div className="bg-ink px-5 py-2.5 text-center text-sm text-paper">
      <strong className="font-semibold text-amber">Gennaio 2027.</strong>{" "}
      Chi richiede l&apos;audit entro il {offer.promoDeadline} non paga il setup da 1.000 € e ha il primo mese gratis.
    </div>
  );
}
