import { CtaLink } from "./cta-link";
import { siteConfig } from "@/lib/site-config";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/90 text-paper backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <a href="#" className="flex items-center gap-2.5 font-display text-lg tracking-tight">
          <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-amber font-mono text-sm font-bold text-ink">0</span>
          {siteConfig.name}
        </a>
        <nav aria-label="Sezioni" className="hidden items-center gap-7 text-sm text-paper/70 lg:flex">
          <a href="#come-funziona" className="transition-colors hover:text-paper">Come funziona</a>
          <a href="#prezzo" className="transition-colors hover:text-paper">Prezzo</a>
          <a href="#garanzie" className="transition-colors hover:text-paper">Garanzie</a>
          <a href="#domande" className="transition-colors hover:text-paper">Domande</a>
        </nav>
        <div className="hidden md:block"><CtaLink size="md" variant="bright">Richieda l&apos;audit gratuito</CtaLink></div>
      </div>
    </header>
  );
}
