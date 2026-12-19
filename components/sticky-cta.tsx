import { CtaLink } from "./cta-link";

export function StickyCta() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink/95 p-3 backdrop-blur md:hidden">
      <CtaLink size="md" variant="bright" className="w-full">Richieda l&apos;audit gratuito</CtaLink>
    </div>
  );
}
