import { CtaLink } from "./cta-link";
import { siteConfig } from "@/lib/site-config";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <a href="#" className="flex items-center gap-2 font-semibold tracking-tight">
          <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-ink font-mono text-sm text-amber">
            0
          </span>
          {siteConfig.name}
        </a>
        <nav aria-label="Sezioni" className="hidden items-center gap-6 text-sm text-muted lg:flex">
          <a href="#come-funziona" className="hover:text-ink">Come funziona</a>
          <a href="#prezzo" className="hover:text-ink">Prezzo</a>
          <a href="#garanzie" className="hover:text-ink">Garanzie</a>
          <a href="#domande" className="hover:text-ink">Domande</a>
        </nav>
        <div className="hidden md:block"><CtaLink size="md">Richieda l&apos;audit gratuito</CtaLink></div>
      </div>
    </header>
  );
}
