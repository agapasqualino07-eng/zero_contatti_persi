import { offer } from "@/lib/site-config";

export function PromoBar() {
  return (
    <div className="bg-amber px-5 py-2.5 text-center text-sm font-medium text-ink">
      <strong className="font-bold">Gennaio 2027.</strong>{" "}
      Se mi chiede l&apos;audit entro il {offer.promoDeadline}, non paga il setup da 1.000 € e il primo mese è gratis.
    </div>
  );
}
