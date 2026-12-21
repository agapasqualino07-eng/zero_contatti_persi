import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-ink text-paper/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-paper/60 sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {siteConfig.name}
          {siteConfig.legalName && ` · ${siteConfig.legalName}`}
          {siteConfig.legalVat && ` · P.IVA ${siteConfig.legalVat}`} · Catania
        </p>
        <Link href="/privacy" className="underline underline-offset-4 hover:text-paper">Privacy</Link>
      </div>
    </footer>
  );
}
