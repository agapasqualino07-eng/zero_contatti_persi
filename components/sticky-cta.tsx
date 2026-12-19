import { CtaLink } from "./cta-link";

export function StickyCta() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 p-3 backdrop-blur md:hidden">
      <CtaLink size="md" className="w-full">Richieda l&apos;audit gratuito</CtaLink>
    </div>
  );
}
