import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { calcolaAudit, contattiDaEventi, leggiRegistroCsv, auditHtml } from "../src/audit.ts";
import { normalizzaNumero } from "../src/testo.ts";
import { reportHtml, reportMensile } from "../src/report.ts";
import { aggiungiEvento, leggiEventi } from "../src/archivio.ts";
import { dataRoma } from "../src/tempo.ts";
import { CLIENTE, prepara } from "./aiuto.ts";

const CONC = { nome: "Auto Prova", indirizzo: "Via Prova 1", durataVisitaMin: 45, orariApertura: "Lun-Ven 9-13, 15-19; Sab 9-13" };

test("numeri normalizzati: +39, 0039 e spazi danno lo stesso numero", () => {
  assert.equal(normalizzaNumero("+39 333 1234567"), "3331234567");
  assert.equal(normalizzaNumero("0039 333-1234567"), "3331234567");
  assert.equal(normalizzaNumero("3331234567"), "3331234567");
  assert.equal(normalizzaNumero("095 123456"), "095123456");
  assert.equal(normalizzaNumero("Anonimo"), "");
});

test("CSV: separatori, formati di data, righe sbagliate", () => {
  const a = leggiRegistroCsv("Data;Ora;Numero;Direzione;Esito\n11/01/2027;10:05;+39 333 1;entrata;Persa\n2027-01-11;10:20;3331;uscita;risposta\nboh;10:00;333;entrata;persa\n11/01/2027;11:00;3339999999;entrata;strano\n");
  assert.equal(a.contatti.length, 3);
  assert.equal(a.avvisi.length, 2);
  assert.equal(a.contatti[0].risposta, false);
  assert.equal(a.contatti[1].direzione, "uscita");
  const b = leggiRegistroCsv('"data e ora","numero","esito"\n"11/01/2027 21:30:15","3331234567","non risposta"\n');
  assert.equal(b.contatti.length, 1);
  assert.equal(b.contatti[0].quando.toISOString(), "2027-01-11T20:30:15.000Z");
  assert.ok(leggiRegistroCsv("a;b\n1;2").avvisi[0].includes("Mancano colonne"));
});

const csv = [
  "data;ora;numero;direzione;esito;canale",
  "11/01/2027;10:00;3330000001;entrata;persa;chiamata", // richiamato dopo 5 min
  "11/01/2027;10:05;3330000001;uscita;risposta;chiamata",
  "11/01/2027;21:00;3330000002;entrata;persa;chiamata", // chiuso, mai richiamato, due tentativi
  "11/01/2027;21:10;3330000002;entrata;persa;chiamata",
  "12/01/2027;11:00;3330000003;entrata;persa;chiamata", // richiamato il giorno dopo la fine? no: 2 ore dopo
  "12/01/2027;13:00;3330000003;uscita;risposta;chiamata",
  "12/01/2027;11:30;3330000004;entrata;risposta;chiamata",
  "12/01/2027;12:00;Anonimo;entrata;persa;chiamata",
  "13/01/2027;10:00;3330000005;entrata;;whatsapp",
  "13/01/2027;10:30;3330000005;uscita;;whatsapp",
  "26/01/2027;10:00;3330000006;entrata;persa;chiamata", // fuori periodo
].join("\n");

test("audit: conteggi, ricontatti, fuori orario, stima", () => {
  const { contatti } = leggiRegistroCsv(csv);
  const r = calcolaAudit(contatti, { dal: dataRoma(2027, 1, 11, 12, 0), giorni: 14, orariApertura: CONC.orariApertura });
  assert.equal(r.chiamateEntrata, 6);
  assert.equal(r.chiamatePerse, 5);
  assert.equal(r.chiamateAnonimePerse, 1);
  assert.equal(r.numeriPersi, 3);
  assert.equal(r.numeriPersiFuoriOrario, 1);
  assert.deepEqual([r.ricontattoChiamate.entro10min, r.ricontattoChiamate.entro1ora, r.ricontattoChiamate.oltre1ora, r.ricontattoChiamate.mai], [1, 0, 1, 1]);
  assert.equal(r.whatsappNumeri, 1);
  assert.equal(r.ricontattoWhatsapp.entro1ora, 1);
  assert.deepEqual(r.numeriDaRichiamare, [{ numero: "3330000002", primaChiamata: "11/01 alle 21:00", tentativi: 2 }]);
  // 1 mai ricontattato in 14 giorni -> 30/14 al mese; 15% x 75% x 40%
  assert.ok(Math.abs(r.stima.contattiPersiMese - 30 / 14) < 1e-9);
  assert.ok(Math.abs(r.stima.autoMese - (30 / 14) * 0.045) < 1e-9);
  assert.equal(r.persePerGiorno.length, 14);
  assert.equal(r.persePerGiorno[0].valore, 3);
});

test("audit senza chiamate in uscita: ricontatto non verificabile, stima su tutti i persi", () => {
  const { contatti } = leggiRegistroCsv(csv.split("\n").filter((r) => !r.includes("uscita")).join("\n"));
  const r = calcolaAudit(contatti, { dal: dataRoma(2027, 1, 11, 12, 0), giorni: 14 });
  assert.equal(r.ricontattoChiamate.nonVerificabile, true);
  assert.ok(Math.abs(r.stima.contattiPersiMese - (3 * 30) / 14) < 1e-9);
  assert.match(auditHtml(r, CONC, { fonti: ["prova"] }), /non contiene le chiamate in uscita/);
});

test("modalità audit: le chiamate deviate si contano e basta", async () => {
  const { assistente, registro } = prepara({ modalita: "audit" });
  await assistente.chiamataPersa(CLIENTE, true);
  await assistente.messaggioCliente(CLIENTE, "la golf");
  assert.equal(registro.uscite.length, 0);
  const c = contattiDaEventi(assistente.eventi);
  assert.equal(c.length, 1);
  assert.equal(c[0].risposta, false);
  // e nel report mensile non contano come chiamate gestite
  assert.equal(reportMensile(assistente.eventi, 2026, 12).chiamatePerse, 0);
});

test("report mensile: giorni, fuori orario, visite, testo protetto", async () => {
  const { assistente, scrivi, orologio } = prepara({ ora: dataRoma(2026, 12, 21, 21, 0) });
  await assistente.chiamataPersa(CLIENTE, true);
  for (const m of ["la renegade", "no", "no", "<b>Luca</b>", "1"]) await scrivi(m);
  orologio.ora = dataRoma(2026, 12, 22, 10, 0);
  await assistente.messaggioCliente("+39 000 7777777", "buongiorno");
  const r = reportMensile(assistente.eventi, 2026, 12, CONC.orariApertura);
  assert.equal(r.contattiPerGiorno.length, 31);
  assert.equal(r.contattiTotali, 2);
  assert.equal(r.fuoriOrario, 1);
  assert.equal(r.clientiConRisposta, 2);
  assert.equal(r.visite.length, 1);
  assert.equal(r.visite[0].nome, "<b>Luca</b>");
  const html = reportHtml(r, CONC, { autoVendute: 1 });
  assert.ok(html.includes("&lt;b&gt;Luca&lt;/b&gt;"));
  assert.ok(!html.includes("<b>Luca</b>"));
  assert.equal(reportMensile(assistente.eventi, 2027, 2).contattiPerGiorno.length, 28);
});

test("archivio: gli eventi salvati si rileggono uguali", () => {
  const dir = mkdtempSync(join(tmpdir(), "zcp-"));
  try {
    const f = join(dir, "sotto", "eventi.jsonl");
    const e = { quando: new Date("2027-01-11T10:00:00Z"), tipo: "stop" as const, telefono: "+39 000", conversazione: "c1", dettagli: { a: 1 } };
    aggiungiEvento(f, e);
    aggiungiEvento(f, { ...e, tipo: "persona" });
    const letti = leggiEventi(f);
    assert.equal(letti.length, 2);
    assert.deepEqual(letti[0], e);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- Secondo giro di revisione ----------
import { unisciFonti } from "../src/audit.ts";

test("registro e chiamate deviate insieme: la stessa chiamata conta una volta", () => {
  const { contatti } = leggiRegistroCsv("data;ora;numero;esito\n11/01/2027;21:00;3330000002;persa\n");
  const deviate = [
    { quando: dataRoma(2027, 1, 11, 21, 1), numero: "3330000002", canale: "chiamata" as const, direzione: "entrata" as const, risposta: false },
    { quando: dataRoma(2027, 1, 11, 22, 0), numero: "3330000009", canale: "chiamata" as const, direzione: "entrata" as const, risposta: false },
  ];
  const tutti = unisciFonti(contatti, deviate);
  assert.equal(tutti.length, 2);
  assert.equal(calcolaAudit(tutti, { dal: dataRoma(2027, 1, 11, 12, 0), giorni: 14 }).chiamatePerse, 2);
});

test("WhatsApp senza risposte registrate: non verificabile e fuori dalla stima", () => {
  const { contatti } = leggiRegistroCsv([
    "data;ora;numero;direzione;esito;canale",
    "11/01/2027;10:00;3330000001;entrata;persa;chiamata",
    "11/01/2027;10:05;3330000001;uscita;risposta;chiamata",
    "11/01/2027;11:00;3330000005;entrata;;whatsapp",
  ].join("\n"));
  const r = calcolaAudit(contatti, { dal: dataRoma(2027, 1, 11, 12, 0), giorni: 14 });
  assert.equal(r.ricontattoWhatsapp.nonVerificabile, true);
  assert.equal(r.stima.contattiPersiMese, 0);
});

test("registro con il solo tipo Ricevuta/Persa/Effettuata", () => {
  const { contatti, avvisi } = leggiRegistroCsv("data;ora;numero;tipo\n11/01/2027;10:00;3331;Ricevuta\n11/01/2027;10:10;3332;Persa\n11/01/2027;10:20;3332;Effettuata\n");
  assert.deepEqual(avvisi, []);
  assert.deepEqual(contatti.map((c) => [c.direzione, c.risposta]), [["entrata", true], ["entrata", false], ["uscita", true]]);
});

test("durata dell'audit non valida: errore chiaro", () => {
  assert.throws(() => calcolaAudit([], { dal: dataRoma(2027, 1, 11, 12, 0), giorni: 0 }), /da 1 a 90/);
  assert.throws(() => calcolaAudit([], { dal: dataRoma(2027, 1, 11, 12, 0), giorni: 14.5 }), /da 1 a 90/);
});

test("file eventi con una riga rovinata: saltata con avviso", () => {
  const dir = mkdtempSync(join(tmpdir(), "zcp-"));
  try {
    const f = join(dir, "eventi.jsonl");
    aggiungiEvento(f, { quando: new Date("2027-01-11T10:00:00Z"), tipo: "stop", telefono: "+39 000" });
    writeFileSync(f, '\n{"quando":"boh","tipo":"stop"}\n{"quando":"2027-01-11T1', { flag: "a" });
    const avvisi: string[] = [];
    assert.equal(leggiEventi(f, avvisi).length, 1);
    assert.deepEqual(avvisi, ["Riga 3 del file eventi non leggibile: saltata.", "Riga 4 del file eventi non leggibile: saltata."]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("report: chi preme 1 ma ha già una visita non risulta come WhatsApp inviato", async () => {
  const { assistente, scrivi } = prepara();
  await assistente.chiamataPersa(CLIENTE, true);
  for (const m of ["la renegade", "no", "no", "Luca", "1"]) await scrivi(m);
  await assistente.chiamataPersa(CLIENTE, true);
  const r = reportMensile(assistente.eventi, 2026, 12);
  assert.equal(r.hannoPremuto1, 2);
  assert.equal(r.conversazioniDaChiamata, 1);
  assert.match(reportHtml(r, CONC), /erano già seguiti da un venditore/);
});

// ---------- Terzo giro di revisione ----------
import { leggiConcessionaria } from "../src/config.ts";

test("CSV con colonna 'timestamp' e orari ISO", () => {
  const a = leggiRegistroCsv("timestamp;numero;esito\n11/01/2027 10:00;3331234567;persa\n2027-01-11T10:30:00.000Z;3331234568;persa\n2027-01-11T12:00:00;3331234569;risposta\n");
  assert.deepEqual(a.avvisi, []);
  assert.equal(a.contatti.length, 3);
  assert.equal(a.contatti[1].quando.toISOString(), "2027-01-11T10:30:00.000Z");
  assert.equal(a.contatti[2].quando.toISOString(), "2027-01-11T11:00:00.000Z");
});

test("CSV con numero chiamato e chiamante: si usa il cliente", () => {
  const { contatti } = leggiRegistroCsv([
    "Data;Ora;Numero chiamato;Numero chiamante;Direzione;Esito",
    "11/01/2027;10:00;095000000;3331111111;entrata;persa",
    "11/01/2027;10:30;3331111111;095000000;uscita;risposta",
  ].join("\n"));
  assert.deepEqual(contatti.map((c) => c.numero), ["3331111111", "3331111111"]);
  const r = calcolaAudit(contatti, { dal: dataRoma(2027, 1, 11, 12, 0), giorni: 14 });
  assert.equal(r.ricontattoChiamate.entro1ora, 1);
});

test("configurazione: durata della visita non valida", () => {
  const dir = mkdtempSync(join(tmpdir(), "zcp-"));
  try {
    const f = join(dir, "c.json");
    writeFileSync(f, JSON.stringify({ nome: "A", indirizzo: "B", durataVisitaMin: "45" }));
    assert.equal(leggiConcessionaria(f).durataVisitaMin, 45);
    writeFileSync(f, JSON.stringify({ nome: "A", indirizzo: "B", durataVisitaMin: 0 }));
    assert.throws(() => leggiConcessionaria(f), /tra 10 e 240/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("senza chiamate in uscita l'elenco da richiamare mostra tutti i persi, con la nota", () => {
  const { contatti } = leggiRegistroCsv("data;ora;numero;esito\n11/01/2027;10:00;3330000001;persa\n11/01/2027;11:00;3330000002;persa\n");
  const r = calcolaAudit(contatti, { dal: dataRoma(2027, 1, 11, 12, 0), giorni: 14 });
  assert.equal(r.numeriDaRichiamare.length, 2);
  assert.match(auditHtml(r, CONC, { conElenco: true, fonti: [] }), /alcuni potrebbero essere già stati richiamati/);
});

test("senza uscite, chi ha richiamato e trovato risposta non è da richiamare; report separa i non interessati", async () => {
  const { contatti } = leggiRegistroCsv("data;ora;numero;esito\n11/01/2027;10:00;3330000001;persa\n11/01/2027;11:00;3330000001;risposta\n11/01/2027;12:00;3330000002;persa\n");
  const r = calcolaAudit(contatti, { dal: dataRoma(2027, 1, 11, 12, 0), giorni: 14 });
  assert.deepEqual(r.numeriDaRichiamare.map((x) => x.numero), ["3330000002"]);

  const { assistente, scrivi, avanti } = prepara();
  await scrivi("la golf");
  await avanti(30);
  await scrivi("no grazie");
  const m = reportMensile(assistente.eventi, 2026, 12);
  assert.equal(m.passaggiAlVenditore, 0);
  assert.equal(m.nonPiuInteressati, 1);
});
