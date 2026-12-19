import { offer } from "@/lib/site-config";

export function PromoBar() {
  return (
    <div className="bg-amber px-5 py-1.5 text-center text-[13px] font-medium text-ink">
      <strong className="font-bold">Gennaio 2027.</strong>{" "}
      Se mi chiedi l&apos;audit entro il {offer.promoDeadline}, non paghi il setup da 1.000 € e il primo mese è gratis.
    </div>
  );
}
