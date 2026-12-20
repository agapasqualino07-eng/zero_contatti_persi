// Utilità per gli strumenti da riga di comando.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

export function argomenti(def: Record<string, string>): Record<string, string | undefined> & { aiuto: boolean } {
  const out: Record<string, string | undefined> = {};
  const argv = process.argv.slice(2);
  let aiuto = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--aiuto" || a === "-h" || a === "--help") { aiuto = true; continue; }
    if (!a.startsWith("--")) throw new Error(`Argomento non riconosciuto: ${a}`);
    const [k, v] = a.slice(2).split("=", 2);
    if (!(k in def)) throw new Error(`Opzione sconosciuta: --${k}. Usa --aiuto per l'elenco.`);
    if (v !== undefined) out[k] = v;
    else if (argv[i + 1] !== undefined && !argv[i + 1].startsWith("--")) out[k] = argv[++i];
    else out[k] = "sì";
  }
  return Object.assign(out, { aiuto });
}

export function stampaAiuto(titolo: string, def: Record<string, string>) {
  console.log(`${titolo}\n\nOpzioni:`);
  for (const [k, v] of Object.entries(def)) console.log(`  --${k.padEnd(16)} ${v}`);
}

export function numeroOpzione(v: string | undefined, nome: string): number | undefined {
  if (v === undefined) return undefined;
  const t = v.trim().replace(/€|\s/g, "");
  // "1.800" e "1.800,50" all'italiana; "1800", "1800,5" e "1800.5" senza separatore delle migliaia.
  let x = NaN;
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) x = Number(t.replace(/\./g, "").replace(",", "."));
  else if (/^\d+([.,]\d+)?$/.test(t)) x = Number(t.replace(",", "."));
  if (!Number.isFinite(x) || x < 0) throw new Error(`--${nome} deve essere un numero, non «${v}».`);
  return x;
}

/** Salva l'HTML e, se richiesto, anche il PDF (con il Chromium di Playwright, se installato). */
export async function salvaDocumento(html: string, uscita: string, conPdf: boolean) {
  const percorsoHtml = resolve(uscita.endsWith(".html") ? uscita : `${uscita}.html`);
  writeFileSync(percorsoHtml, html, "utf8");
  console.log(`Creato ${percorsoHtml}`);
  if (!conPdf) return;
  let playwright: { chromium: { launch: () => Promise<any> } };
  try {
    playwright = createRequire(import.meta.url)("playwright");
  } catch {
    console.error("Per il PDF serve Playwright (npm install playwright). Puoi anche aprire l'HTML nel browser e stampare in PDF.");
    process.exitCode = 1;
    return;
  }
  const browser = await playwright.chromium.launch();
  try {
    const pagina = await browser.newPage();
    await pagina.setContent(html, { waitUntil: "load" });
    const percorsoPdf = percorsoHtml.replace(/\.html$/, ".pdf");
    await pagina.pdf({ path: percorsoPdf, format: "A4", printBackground: true, margin: { top: "16mm", bottom: "16mm", left: "14mm", right: "14mm" } });
    console.log(`Creato ${percorsoPdf}`);
  } finally {
    await browser.close();
  }
}

export async function esegui(principale: () => Promise<void>) {
  try {
    await principale();
  } catch (e) {
    console.error(`Errore: ${e instanceof Error ? e.message : String(e)}`);
    process.exitCode = 1;
  }
}
