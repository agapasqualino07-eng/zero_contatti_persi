// Un test per ogni problema trovato in revisione, così non torna.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CLIENTE, INTESTAZIONE_AUTO, INTESTAZIONE_VENDITORI, listinoProva, prepara } from "./aiuto.ts";
import { cercaAuto, listinoDaRighe } from "../src/listino.ts";
import { comando, sceltaNumero, siNo } from "../src/testo.ts";
import { leggiOrari } from "../src/tempo.ts";

const VENDITORI = [INTESTAZIONE_VENDITORI, ["Marco", "+39 000 0000001", "Lun-Sab 9-19", null]];
const riga = (codice: string, marca: string, modello: string, prezzo: string | number) =>
  [codice, "Disponibile", marca, modello, "", 2019, 50000, "Benzina", "Manuale", prezzo, "Sì", null, "Marco", null];

test("orario scelto in ritardo e ormai passato: propone orari nuovi", async () => {
  const { registro, scrivi, avanti } = prepara();
  for (const m of ["la renegade", "no", "no", "Luca"]) await scrivi(m);
  await avanti(96);
  const r = await scrivi("1");
  assert.match(r, /ormai è passato[\s\S]*Posso fissarle una visita/);
  assert.ok(!registro.uscite.some((u) => u.tipo === "visita"));
});

test("follow-up in fase visita: ripropone orari validi", async () => {
  const { registro, scrivi, avanti } = prepara();
  for (const m of ["la renegade", "no", "no", "Luca"]) await scrivi(m);
  await avanti(3.25);
  const u = registro.uscite.at(-1);
  assert.ok(u?.tipo === "testo" && /Le riscrivo[\s\S]*1\) /.test(u.testo));
});

test("nessun promemoria dopo il passaggio al venditore o la presa in carico", async () => {
  for (const azione of ["messaggio", "presa"] as const) {
    const { assistente, registro, scrivi, avanti } = prepara();
    for (const m of ["la renegade", "no", "no", "Luca", "2"]) await scrivi(m);
    if (azione === "messaggio") await scrivi("posso spostarla a giovedì?");
    else await assistente.venditorePrende(CLIENTE);
    registro.svuota();
    await avanti(30);
    assert.ok(!registro.uscite.some((u) => u.tipo === "template"), azione);
  }
});

test("chi ha già una visita e richiama premendo 1: solo avviso al venditore", async () => {
  const { assistente, registro, scrivi, avanti } = prepara();
  for (const m of ["la renegade", "no", "no", "Luca", "2"]) await scrivi(m);
  registro.svuota();
  await assistente.chiamataPersa(CLIENTE, true);
  assert.equal(assistente.conversazione(CLIENTE)?.fase, "confermato");
  const soloAvvisi = registro.uscite.every((u) => u.tipo === "avviso");
  assert.ok(soloAvvisi);
  await avanti(30);
  const template = registro.uscite.filter((u) => u.tipo === "template");
  assert.equal(template.length, 1);
  assert.ok(template[0].tipo === "template" && template[0].nome === "promemoria_visita");
});

test("permuta: una frase qualsiasi non è un'auto", async () => {
  const { assistente, scrivi } = prepara();
  await scrivi("la renegade");
  assert.match(await scrivi("Devo pensarci un attimo"), /sì o no/);
  assert.equal(assistente.conversazione(CLIENTE)?.permuta, undefined);
  assert.match(await scrivi("ho una opel corsa"), /finanziamento/);
  assert.equal(assistente.conversazione(CLIENTE)?.permutaDettagli, "ho una opel corsa");
});

test("orari: 'giorni' non è giovedì, 'tutti i giorni' è tutta la settimana", () => {
  const o = leggiOrari("Tutti i giorni 9-19")!;
  assert.equal(o.size, 7);
  const e = leggiOrari("Lun-Ven 9-13 (eventi esclusi)")!;
  assert.deepEqual([...e.keys()].sort(), [1, 2, 3, 4, 5]);
  assert.equal(leggiOrari("su appuntamento 9-19"), undefined);
});

test("visita fissata e domanda sull'indirizzo: nessuna domanda sull'auto", async () => {
  const { scrivi } = prepara();
  for (const m of ["la renegade", "no", "no", "Luca", "1"]) await scrivi(m);
  const r = await scrivi("Dove siete?");
  assert.match(r, /Via Prova 1/);
  assert.doesNotMatch(r, /Quale auto/);
});

test("STOP e PERSONA dentro una frase", () => {
  assert.equal(comando("Stop grazie"), "stop");
  assert.equal(comando("Per favore non scrivetemi più"), "stop");
  assert.equal(comando("basta così"), "stop");
  assert.equal(comando("vorrei parlare con un venditore"), "persona");
  assert.equal(comando("PERSONA"), "persona");
  assert.equal(comando("mi richiamate?"), "persona");
  assert.equal(comando("la golf è ancora disponibile?"), undefined);
});

test("una scelta dentro un rifiuto non è una scelta", () => {
  assert.equal(sceltaNumero("la seconda costa troppo, avete altro?", 2), undefined);
  assert.equal(sceltaNumero("la seconda", 2), 2);
  assert.equal(sceltaNumero("2 grazie", 2), 2);
});

test("risposte incerte non diventano un no", () => {
  assert.equal(siNo("Non so ancora"), undefined);
  assert.equal(siNo("non saprei"), undefined);
  assert.equal(siNo("forse"), undefined);
  assert.equal(siNo("non mi interessa"), false);
  assert.equal(siNo("no grazie"), false);
  assert.equal(siNo("sì certo"), true);
});

test("listino ricaricato tra elenco e scelta: niente auto sbagliate o vendute", async () => {
  const { assistente, scrivi } = prepara();
  await scrivi("la golf");
  const l = listinoProva();
  l.auto = l.auto.filter((a) => a.codice !== "A101");
  for (const a of l.auto) if (a.codice === "A102") a.stato = "Venduta";
  assistente.aggiornaListino(l);
  assert.match(await scrivi("2"), /non è più disponibile/);
  const { scrivi: s2, assistente: a2 } = prepara();
  await s2("la golf");
  const l2 = listinoProva();
  l2.auto = l2.auto.filter((a) => a.codice !== "A101");
  a2.aggiornaListino(l2);
  assert.match(await s2("1"), /non è più disponibile/);
});

test("modelli che sono parole comuni: servono marca o articolo", () => {
  const l = listinoDaRighe([INTESTAZIONE_AUTO, riga("T1", "Fiat", "Tipo", 14000)], VENDITORI);
  assert.deepEqual(cercaAuto(l, "Salve, che tipo di garanzia date sulle usate?"), []);
  assert.equal(cercaAuto(l, "avete la tipo?").length, 1);
  assert.equal(cercaAuto(l, "fiat tipo").length, 1);
});

test("prezzi in formato ambiguo: non letti e segnalati", () => {
  const l = listinoDaRighe(
    [INTESTAZIONE_AUTO, riga("P1", "Fiat", "Panda", "€ 12,900"), riga("P2", "Fiat", "Panda", "12900.50"), riga("P3", "Fiat", "Panda", "12.900 €"), riga("P4", "Fiat", "Panda", "9800")],
    VENDITORI,
  );
  assert.deepEqual(l.auto.map((a) => a.prezzo), [undefined, undefined, 12900, 9800]);
  assert.equal(l.avvisi.filter((a) => a.includes("prezzo non leggibile")).length, 2);
});

test("codici duplicati: seconda riga ignorata con avviso", () => {
  const l = listinoDaRighe([INTESTAZIONE_AUTO, riga("A1", "Fiat", "Panda", 12900), riga("A1", "Fiat", "Panda", 9000)], VENDITORI);
  assert.equal(l.auto.length, 1);
  assert.ok(l.avvisi.some((a) => a.includes("già usato")));
});

test("dopo il tasto 1, un saluto non conta come errore", async () => {
  const { assistente, scrivi } = prepara();
  await assistente.chiamataPersa(CLIENTE, true);
  assert.match(await scrivi("Buongiorno"), /Quale auto/);
  assert.match(await scrivi("Salve, sono interessato"), /Non trovo/);
  assert.notEqual(assistente.conversazione(CLIENTE)?.fase, "venditore");
});

// ---------- Secondo giro di revisione ----------

test("'non sono interessato' è un no, 'non mi dispiacerebbe' non lo è", () => {
  assert.equal(siNo("non sono interessato"), false);
  assert.equal(siNo("non ho auto da dare"), false);
  assert.equal(siNo("non mi dispiacerebbe"), undefined);
  assert.equal(siNo("non vedo perché no"), undefined);
});

test("domande normali non diventano STOP", () => {
  assert.equal(comando("ha lo start stop?"), undefined);
  assert.equal(comando("basta che sia diesel"), undefined);
  assert.equal(comando("non mi mandate le foto?"), undefined);
  assert.equal(comando("non mandatemi più messaggi"), "stop");
  assert.equal(comando("basta"), "stop");
});

test("orari con abbreviazioni e accenti", () => {
  assert.deepEqual([...leggiOrari("Lun-Giov 9-19")!.keys()], [1, 2, 3, 4]);
  assert.deepEqual([...leggiOrari("Merc 9-13; Mart. 15-19")!.keys()].sort(), [2, 3]);
  assert.equal(leggiOrari("Lunedí-Sabato 9-19")!.size, 6);
  assert.equal(leggiOrari("domani 9-19"), undefined);
});

test("follow-up in fase visita senza orari liberi: passaggio al venditore, non un follow-up", async () => {
  const { assistente, registro, scrivi, avanti } = prepara();
  for (const m of ["la renegade", "no", "no", "Luca"]) await scrivi(m);
  // l'agenda di Marco si riempie per tutti i giorni successivi
  const agenda = (assistente as unknown as { d: { agenda: { creaVisita: (...a: unknown[]) => Promise<string> } } }).d.agenda;
  const v = listinoProva().venditori[0];
  await agenda.creaVisita(v, { inizio: new Date(Date.UTC(2026, 11, 21)), fine: new Date(Date.UTC(2027, 0, 31)) }, "pieno", "");
  registro.svuota();
  await avanti(3.25);
  const testi = registro.uscite.filter((u) => u.tipo === "testo");
  assert.equal(testi.length, 1);
  assert.ok(testi[0].tipo === "testo" && !/Le riscrivo/.test(testi[0].testo) && /il venditore la contatta/.test(testi[0].testo));
  assert.equal(assistente.eventi.filter((e) => e.tipo === "follow_up").length, 0);
});

test("stesso cliente con il numero scritto in modi diversi: una sola conversazione", async () => {
  const { assistente, registro } = prepara();
  await assistente.chiamataPersa("+39 000 1234567", true);
  await assistente.messaggioCliente("390001234567", "la renegade");
  assert.equal(assistente.conversazioni.size, 1);
  assert.equal(assistente.eventi.filter((e) => e.tipo === "consenso").length, 1);
  assert.ok(registro.uscite.some((u) => u.tipo === "testo" && /Renegade/.test(u.testo)));
});
