import { test } from "node:test";
import assert from "node:assert/strict";
import { CLIENTE, SEGRETO, listinoProva, prepara } from "./aiuto.ts";
import { reportMensile } from "../src/report.ts";
import { dataRoma } from "../src/tempo.ts";

const testiAlCliente = (r: ReturnType<typeof prepara>["registro"]) =>
  r.uscite.filter((u) => u.tipo === "testo" || u.tipo === "template").length;

test("percorso completo: chiamata, auto, permuta, finanziamento, nome, visita", async () => {
  const { assistente, registro, scrivi } = prepara();
  await assistente.chiamataPersa(CLIENTE, true);
  const [primo] = registro.svuota();

  assert.equal(primo.tipo, "template");
  assert.match(primo.tipo === "template" ? primo.testo : "", /intelligenza artificiale[\s\S]*PERSONA[\s\S]*STOP/);

  assert.match(await scrivi("la golf"), /Ho trovato più auto/);
  assert.match(await scrivi("la seconda"), /21\.500\s€[\s\S]*permuta/);
  assert.match(await scrivi("Sì, una Punto del 2012 con 150000 km"), /finanziamento/);
  assert.match(await scrivi("no grazie"), /Come si chiama/);
  const orari = await scrivi("Luca");
  registro.svuota();
  assert.match(orari, /con Giulia:\n1\) lunedì 21 dicembre alle 12:00\n2\) martedì 22 dicembre alle 9:00/);
  await assistente.messaggioCliente(CLIENTE, "2");
  const uscite = registro.svuota();
  const visita = uscite.find((u) => u.tipo === "visita");
  const avviso = uscite.find((u) => u.tipo === "avviso");
  assert.equal(visita?.tipo === "visita" && visita.venditore, "Giulia");
  assert.ok(avviso?.tipo === "avviso");
  assert.match(avviso.testo, /Nome: Luca/);
  assert.match(avviso.testo, /Permuta: sì, una Punto del 2012 con 150000 km/);
  assert.match(avviso.testo, /Finanziamento: no/);
  assert.match(avviso.testo, /Visita: martedì 22 dicembre alle 9:00/);
  assert.ok(uscite.some((u) => u.tipo === "testo" && /Fatto: la aspettiamo martedì 22 dicembre alle 9:00[\s\S]*promemoria/.test(u.testo)));
  assert.equal(assistente.conversazioni.get(CLIENTE)?.fase, "confermato");
});

test("chi non preme 1 non riceve messaggi: solo avviso al venditore", async () => {
  const { assistente, registro, avanti } = prepara();
  await assistente.chiamataPersa(CLIENTE, false);
  await avanti(100);
  assert.equal(testiAlCliente(registro), 0);
  assert.equal(registro.uscite.length, 1);
  assert.match(registro.uscite[0].tipo === "avviso" ? registro.uscite[0].testo : "", /Chiamata persa da \+39/);
});

test("STOP: conferma, poi silenzio totale, anche nei follow-up", async () => {
  const { assistente, registro, scrivi, avanti } = prepara();
  await assistente.chiamataPersa(CLIENTE, true);
  registro.svuota();
  assert.match(await scrivi("Stop"), /non le scriveremo più/);
  registro.svuota();
  assert.equal(await scrivi("ciao, la golf?"), "");
  await avanti(24 * 7);
  assert.equal(testiAlCliente(registro), 0);
  assert.ok(assistente.eventi.some((e) => e.tipo === "stop"));
});

test("PERSONA: passa al venditore con riepilogo e il bot tace", async () => {
  const { assistente, registro, scrivi, avanti } = prepara();
  await scrivi("la panda");
  registro.svuota();
  assert.match(await scrivi("persona"), /la passo a un venditore/);
  const avviso = registro.svuota().find((u) => u.tipo === "avviso");
  assert.ok(avviso?.tipo === "avviso" && avviso.venditore === "Marco" && /chiesto di parlare con una persona/.test(avviso.testo));
  assert.equal(await scrivi("allora?"), "");
  await avanti(24 * 5);
  assert.equal(testiAlCliente(registro), 0);
  assert.equal(assistente.conversazioni.get(CLIENTE)?.fase, "venditore");
});

test("prezzo mancante: nessun numero inventato", async () => {
  const { scrivi } = prepara();
  const r = await scrivi("quanto costa la panda?");
  assert.match(r, /prezzo di questa auto non è nel listino/);
  assert.doesNotMatch(r, /€/);
  const r2 = await scrivi("ma quanto costa?");
  assert.match(r2, /non è nel listino/);
  assert.doesNotMatch(r2, /€/);
});

test("auto venduta o prenotata: non viene proposta", async () => {
  const { scrivi } = prepara();
  assert.match(await scrivi("avete la fiesta?"), /già venduta/);
  assert.match(await scrivi("e la yaris?"), /prenotata/);
});

test("auto sconosciuta due volte: passa al venditore", async () => {
  const { assistente, scrivi } = prepara();
  assert.match(await scrivi("buonasera"), /Quale auto le interessa/); // primo messaggio: nessun errore contato
  assert.match(await scrivi("una lamborghini"), /Non trovo questa auto/);
  assert.match(await scrivi("una ferrari allora"), /passarla a un venditore/);
  assert.equal(assistente.conversazioni.get(CLIENTE)?.fase, "venditore");
});

test("messaggi fuori tema, insulti o in altre lingue finiscono al venditore", async () => {
  for (const frasi of [["sei un idiota", "idiota"], ["Hello, do you have cars?", "I want a car"]]) {
    const { assistente, scrivi } = prepara();
    await scrivi("buongiorno");
    for (const f of frasi) await scrivi(f);
    assert.equal(assistente.conversazioni.get(CLIENTE)?.fase, "venditore");
  }
});

test("finanziamento chiesto per auto non finanziabile", async () => {
  const { scrivi } = prepara();
  await scrivi("la renegade");
  await scrivi("no");
  assert.match(await scrivi("sì"), /listino non prevede il finanziamento/);
});

test("domanda sul prezzo a metà percorso: risponde e ripete la domanda, senza contare un errore", async () => {
  const { assistente, scrivi } = prepara();
  await scrivi("la renegade");
  const r = await scrivi("quanto costa?");
  assert.match(r, /17\.800\s€[\s\S]*permuta/);
  assert.equal(assistente.conversazioni.get(CLIENTE)?.tentativiFalliti, 0);
  assert.match(await scrivi("dove siete?"), /Via Prova 1[\s\S]*permuta/);
});

test("il primo messaggio scritto dal cliente riceve la presentazione AI e la risposta", async () => {
  const { scrivi } = prepara();
  const r = await scrivi("Salve, la jeep renegade è ancora disponibile?");
  assert.match(r, /assistente virtuale[\s\S]*intelligenza artificiale[\s\S]*PERSONA[\s\S]*STOP[\s\S]*Renegade/);
});

test("le note interne non escono mai, in nessun messaggio", async () => {
  const { assistente, registro, scrivi } = prepara();
  await assistente.chiamataPersa(CLIENTE, true);
  for (const m of ["la golf", "1", "no", "sì", "Anna", "1", "spostiamo?"]) await scrivi(m);
  assert.ok(!JSON.stringify(registro.uscite).includes(SEGRETO));
  assert.ok(!JSON.stringify(assistente.eventi).includes(SEGRETO));
});

test("il venditore prende la chat: il bot tace", async () => {
  const { assistente, registro, scrivi } = prepara();
  await scrivi("la golf");
  await assistente.venditorePrende(CLIENTE);
  registro.svuota();
  assert.equal(await scrivi("1"), "");
});

test("follow-up: al massimo 3, mai di notte, con template fuori dalle 24 ore", async () => {
  const { assistente, registro, avanti } = prepara({ ora: dataRoma(2026, 12, 21, 18, 0) });
  await assistente.chiamataPersa(CLIENTE, true);
  registro.svuota();
  await avanti(24 * 10);
  const inviati = registro.uscite.filter((u) => u.tipo === "template");
  assert.equal(inviati.length, 3);
  // il cliente non ha mai scritto: fuori finestra, solo template
  assert.ok(inviati.every((u) => u.tipo === "template" && u.nome === "ripresa_contatto"));
  const fu = assistente.eventi.filter((e) => e.tipo === "follow_up");
  for (const e of fu) {
    const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", hour: "2-digit", hourCycle: "h23" }).format(e.quando));
    assert.ok(h >= 9 && h < 20, `follow-up alle ${h}`);
  }
});

test("follow-up dentro le 24 ore: testo libero con la domanda in sospeso", async () => {
  const { registro, scrivi, avanti } = prepara();
  await scrivi("la renegade");
  await avanti(3.25);
  const u = registro.uscite.at(-1);
  assert.ok(u?.tipo === "testo" && /Le riscrivo[\s\S]*permuta/.test(u.testo));
});

test("promemoria il giorno prima, con template", async () => {
  const { registro, scrivi, avanti } = prepara();
  for (const m of ["la renegade", "no", "no", "Luca"]) await scrivi(m);
  await scrivi("2"); // martedì 22 alle 9:00
  registro.svuota();
  await avanti(30);
  const t = registro.uscite.filter((u) => u.tipo === "template");
  assert.equal(t.length, 1);
  assert.ok(t[0].tipo === "template" && t[0].nome === "promemoria_visita" && /martedì 22 dicembre alle 9:00/.test(t[0].testo));
});

test("dopo la visita: 'grazie' non disturba il venditore, altre richieste sì", async () => {
  const { registro, scrivi } = prepara();
  for (const m of ["la renegade", "no", "no", "Luca", "1"]) await scrivi(m);
  registro.svuota();
  assert.match(await scrivi("grazie"), /a presto/);
  assert.ok(!registro.uscite.some((u) => u.tipo === "avviso"));
  await scrivi("devo spostare la visita");
  assert.ok(registro.uscite.some((u) => u.tipo === "avviso" && /dopo aver prenotato/.test(u.testo)));
});

test("ALTRO o orari del venditore illeggibili: l'orario lo fissa il venditore", async () => {
  const a = prepara();
  for (const m of ["la renegade", "no", "no", "Luca"]) await a.scrivi(m);
  assert.match(await a.scrivi("altro"), /il venditore la contatta/);

  const b = prepara({ listino: listinoProva("quando capita") });
  for (const m of ["la renegade", "no", "no"]) await b.scrivi(m);
  assert.match(await b.scrivi("Luca"), /il venditore la contatta/);
});

test("report mensile", async () => {
  const { assistente, scrivi } = prepara();
  await assistente.chiamataPersa("+39 000 9999999", false);
  await assistente.chiamataPersa(CLIENTE, true);
  for (const m of ["la renegade", "no", "no", "Luca", "1"]) await scrivi(m);
  await assistente.messaggioCliente("+39 000 8888888", "STOP");
  const r = reportMensile(assistente.eventi, 2026, 12);
  assert.equal(r.chiamatePerse, 2);
  assert.equal(r.hannoPremuto1, 1);
  assert.equal(r.clientiGestiti, 2);
  assert.equal(r.conversazioniWhatsapp, 1);
  assert.equal(r.appuntamenti, 1);
  assert.equal(r.stop, 1);
  assert.equal(r.tempoMedioPrimaRispostaSec, 0);
});
