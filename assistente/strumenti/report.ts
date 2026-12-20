// Report mensile da mandare al concessionario.
// Esempio: npm run report -- --eventi dati/eventi.jsonl --concessionaria demo/concessionaria-demo.json --mese 2026-12 --vendute 2 --pdf
import { readFileSync } from "node:fs";
import { leggiEventi } from "../src/archivio.ts";
import { leggiConcessionaria } from "../src/config.ts";
import { reportHtml, reportInTesto, reportMensile } from "../src/report.ts";
import type { RisultatoAudit } from "../src/audit.ts";
import { argomenti, esegui, numeroOpzione, salvaDocumento, stampaAiuto } from "./comune.ts";

const OPZIONI = {
  eventi: "file degli eventi (JSONL) registrati dall'assistente [obbligatorio]",
  concessionaria: "file JSON della concessionaria (nome, indirizzo, orariApertura) [obbligatorio]",
  mese: "mese del report, aaaa-mm [obbligatorio]",
  vendute: "auto vendute ai clienti gestiti, dichiarate dalla concessionaria",
  audit: "riepilogo JSON dell'audit di 14 giorni, per il confronto prima/dopo",
  uscita: "file di uscita (default: report-<mese>.html)",
  pdf: "crea anche il PDF",
};

await esegui(async () => {
  const a = argomenti(OPZIONI);
  if (a.aiuto || !a.eventi || !a.concessionaria || !a.mese) {
    stampaAiuto("Report mensile per il concessionario", OPZIONI);
    if (!a.aiuto) process.exitCode = 1;
    return;
  }
  const m = /^(\d{4})-(\d{2})$/.exec(a.mese);
  if (!m || +m[2] < 1 || +m[2] > 12) throw new Error("--mese va scritto come aaaa-mm, per esempio 2027-02.");
  const conc = leggiConcessionaria(a.concessionaria);
  const avvisi: string[] = [];
  const r = reportMensile(leggiEventi(a.eventi, avvisi), +m[1], +m[2], conc.orariApertura);
  for (const x of avvisi) console.warn(`! ${x}`);
  const audit = a.audit ? (JSON.parse(readFileSync(a.audit, "utf8")) as RisultatoAudit) : undefined;
  console.log(reportInTesto(r) + "\n");
  await salvaDocumento(reportHtml(r, conc, { autoVendute: numeroOpzione(a.vendute, "vendute"), audit }), a.uscita ?? `report-${a.mese}.html`, !!a.pdf);
});
