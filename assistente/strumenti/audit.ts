// Audit gratuito di 14 giorni: report da portare in sede e riepilogo JSON per il report mensile.
// Esempio: npm run audit -- --chiamate demo/registro-demo.csv --concessionaria demo/concessionaria-demo.json --dal 2027-01-11 --pdf
import { readFileSync, writeFileSync } from "node:fs";
import { leggiEventi } from "../src/archivio.ts";
import { leggiConcessionaria } from "../src/config.ts";
import { IPOTESI_PREDEFINITE, auditHtml, calcolaAudit, contattiDaEventi, leggiRegistroCsv, unisciFonti, type Contatto } from "../src/audit.ts";
import { dataRoma } from "../src/tempo.ts";
import { argomenti, esegui, numeroOpzione, salvaDocumento, stampaAiuto } from "./comune.ts";

const OPZIONI = {
  chiamate: "registro chiamate (CSV) esportato dal centralino o dall'operatore",
  eventi: "eventi JSONL delle chiamate deviate al nostro numero in modalità audit",
  concessionaria: "file JSON della concessionaria [obbligatorio]",
  dal: "primo giorno dell'audit, aaaa-mm-gg [obbligatorio]",
  giorni: "durata in giorni (default 14)",
  margine: `margine medio per auto in euro (default ${IPOTESI_PREDEFINITE.margine})`,
  appuntamento: `% di clienti che fissano una visita (default ${IPOTESI_PREDEFINITE.appuntamentoPct})`,
  presentazione: `% che si presentano (default ${IPOTESI_PREDEFINITE.presentazionePct})`,
  acquisto: `% che comprano (default ${IPOTESI_PREDEFINITE.acquistoPct})`,
  elenco: "aggiunge l'elenco dei numeri da richiamare (uso interno della concessionaria)",
  uscita: "file di uscita (default: audit-<dal>.html; accanto viene salvato il riepilogo .json)",
  pdf: "crea anche il PDF",
};

await esegui(async () => {
  const a = argomenti(OPZIONI);
  if (a.aiuto || (!a.chiamate && !a.eventi) || !a.concessionaria || !a.dal) {
    stampaAiuto("Audit dei contatti persi (14 giorni). Serve almeno una fonte: --chiamate o --eventi.", OPZIONI);
    if (!a.aiuto) process.exitCode = 1;
    return;
  }
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(a.dal);
  if (!d) throw new Error("--dal va scritto come aaaa-mm-gg, per esempio 2027-01-11.");
  const conc = leggiConcessionaria(a.concessionaria);
  let contatti: Contatto[] = [];
  const fonti: string[] = [];
  let ricontattoVerificabile = false;
  if (a.chiamate) {
    const { contatti: c, avvisi } = leggiRegistroCsv(readFileSync(a.chiamate, "utf8"));
    for (const x of avvisi) console.warn(`! ${x}`);
    contatti.push(...c);
    ricontattoVerificabile = c.some((x) => x.direzione === "uscita");
    fonti.push(`Registro delle chiamate della concessionaria (${c.length} righe lette${ricontattoVerificabile ? ", con le chiamate in uscita" : ", senza le chiamate in uscita"}).`);
  }
  if (a.eventi) {
    const avvisiEventi: string[] = [];
    const deviate = contattiDaEventi(leggiEventi(a.eventi, avvisiEventi));
    for (const x of avvisiEventi) console.warn(`! ${x}`);
    const prima = contatti.length;
    contatti = unisciFonti(contatti, deviate);
    const aggiunte = contatti.length - prima;
    fonti.push(`Chiamate senza risposta deviate al numero di Zero contatti persi (${deviate.length}), solo contate` +
      (a.chiamate ? `: ${deviate.length - aggiunte} erano già nel registro e non sono state contate due volte.` : "."));
  }
  const ipotesi = {
    ...IPOTESI_PREDEFINITE,
    margine: numeroOpzione(a.margine, "margine") ?? IPOTESI_PREDEFINITE.margine,
    margineIndicato: a.margine !== undefined,
    appuntamentoPct: numeroOpzione(a.appuntamento, "appuntamento") ?? IPOTESI_PREDEFINITE.appuntamentoPct,
    presentazionePct: numeroOpzione(a.presentazione, "presentazione") ?? IPOTESI_PREDEFINITE.presentazionePct,
    acquistoPct: numeroOpzione(a.acquisto, "acquisto") ?? IPOTESI_PREDEFINITE.acquistoPct,
  };
  for (const [k, v] of Object.entries(ipotesi)) {
    if (k.endsWith("Pct") && typeof v === "number" && v > 100) throw new Error(`Le percentuali vanno da 0 a 100 (${k} = ${v}).`);
  }
  const r = calcolaAudit(contatti, {
    dal: dataRoma(+d[1], +d[2], +d[3], 12, 0),
    giorni: numeroOpzione(a.giorni, "giorni") ?? 14, // calcolaAudit accetta solo interi da 1 a 90
    orariApertura: conc.orariApertura,
    ipotesi,
    ricontattoVerificabile,
  });
  const uscita = a.uscita ?? `audit-${a.dal}.html`;
  const json = uscita.replace(/\.html$/, "") + ".json";
  // Il riepilogo JSON serve al report mensile: niente numeri di telefono.
  writeFileSync(json, JSON.stringify({ ...r, numeriDaRichiamare: [] }, null, 2), "utf8");
  console.log(`Chiamate ricevute ${r.chiamateEntrata}, senza risposta ${r.chiamatePerse}, clienti persi ${r.numeriPersi}, mai ricontattati ${r.ricontattoChiamate.nonVerificabile ? "n.d." : r.ricontattoChiamate.mai}.`);
  console.log(`Creato ${json}`);
  await salvaDocumento(auditHtml(r, conc, { conElenco: !!a.elenco, fonti }), uscita, !!a.pdf);
});
