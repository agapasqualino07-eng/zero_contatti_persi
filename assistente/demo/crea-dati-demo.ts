// Dati inventati per provare audit e report mensile:
// - demo/registro-demo.csv: 14 giorni di chiamate di una concessionaria finta (dal 11/01/2027)
// - demo/eventi-demo.jsonl: febbraio 2027 con l'assistente attivo, clienti finti
// Numeri di telefono del tipo +39 000 ...: non esistono.
import { existsSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Assistente } from "../src/assistente.ts";
import { aggiungiEvento } from "../src/archivio.ts";
import { leggiListino } from "../src/listino.ts";
import { testoTemplate } from "../src/messaggi.ts";
import { Registro, agendaFinta, avvisiFinti, whatsappFinto } from "../src/porte.ts";
import { dataRoma, partiRoma } from "../src/tempo.ts";

const qui = (f: string) => fileURLToPath(new URL(f, import.meta.url));

// Numeri casuali ripetibili
let seme = 20270111;
const caso = () => ((seme = (seme * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const intero = (a: number, b: number) => a + Math.floor(caso() * (b - a + 1));
const numero = () => `+39 000 ${String(intero(1000000, 9999999))}`;

// ---------- Registro chiamate per l'audit ----------
const righe = ["data;ora;numero;direzione;esito;canale"];
const fmt = (d: Date) => {
  const p = partiRoma(d);
  return `${String(p.giorno).padStart(2, "0")}/${String(p.mese).padStart(2, "0")}/${p.anno};${String(p.ora).padStart(2, "0")}:${String(p.minuto).padStart(2, "0")}`;
};
const apertoDemo = (g: number, ora: number) => (g >= 1 && g <= 5 && ((ora >= 9 && ora < 13) || (ora >= 15.5 && ora < 19.5))) || (g === 6 && ora >= 9 && ora < 13);
for (let giorno = 0; giorno < 16; giorno++) {
  const base = partiRoma(dataRoma(2027, 1, 11 + giorno, 12, 0));
  const g = base.giornoSettimana;
  const chiamate = g === 0 ? intero(2, 5) : g === 6 ? intero(10, 16) : intero(16, 26);
  for (let k = 0; k < chiamate; k++) {
    // più chiamate nelle ore di punta, alcune la sera e la mattina presto
    const ora = caso() < 0.18 ? (caso() < 0.5 ? intero(7, 8) + caso() : intero(19, 22) + caso()) : intero(9, 18) + caso();
    const quando = dataRoma(base.anno, base.mese, base.giorno, Math.floor(ora), Math.floor((ora % 1) * 60));
    const aperto = apertoDemo(g, ora);
    const persa = !aperto || caso() < (ora >= 12 && ora < 13 ? 0.35 : 0.2);
    const tel = caso() < 0.04 ? "Anonimo" : numero();
    righe.push(`${fmt(quando)};${tel};entrata;${persa ? "persa" : "risposta"};chiamata`);
    if (persa && tel !== "Anonimo") {
      if (caso() < 0.25) righe.push(`${fmt(new Date(quando.getTime() + intero(5, 40) * 60_000))};${tel};entrata;persa;chiamata`);
      const r = caso();
      const attesaMin = r < 0.15 ? intero(2, 10) : r < 0.35 ? intero(11, 60) : r < 0.6 ? intero(120, 60 * 30) : -1;
      if (attesaMin > 0) righe.push(`${fmt(new Date(quando.getTime() + attesaMin * 60_000))};${tel};uscita;risposta;chiamata`);
    }
    if (caso() < 0.12) {
      const wa = numero();
      const t = new Date(quando.getTime() + intero(0, 300) * 60_000);
      righe.push(`${fmt(t)};${wa};entrata;;whatsapp`);
      if (caso() < 0.7) righe.push(`${fmt(new Date(t.getTime() + intero(3, 60 * 20) * 60_000))};${wa};uscita;;whatsapp`);
    }
  }
}
writeFileSync(qui("./registro-demo.csv"), righe.join("\n") + "\n", "utf8");
console.log(`Creato demo/registro-demo.csv (${righe.length - 1} righe)`);

// ---------- Un mese con l'assistente attivo ----------
const percorsoListino = qui("./listino-demo.xlsx");
if (!existsSync(percorsoListino)) {
  console.error("Manca demo/listino-demo.xlsx: lancia prima npm run demo:listino");
  process.exit(1);
}
const fileEventi = qui("./eventi-demo.jsonl");
rmSync(fileEventi, { force: true });
let orologio = dataRoma(2027, 2, 1, 8, 0);
const registro = new Registro();
const assistente = new Assistente({
  concessionaria: { nome: "Auto Demo Catania", indirizzo: "Via dell'Esempio 1, Catania", durataVisitaMin: 45 },
  listino: await leggiListino(percorsoListino),
  whatsapp: whatsappFinto(registro, testoTemplate),
  agenda: agendaFinta(registro),
  avvisi: avvisiFinti(registro),
  adesso: () => orologio,
  suEvento: (e) => aggiungiEvento(fileEventi, e),
});
const avanti = (min: number) => (orologio = new Date(orologio.getTime() + min * 60_000));
const copioni = [
  ["la golf", "1", "no", "sì", "Luca", "1"],
  ["avete la renegade?", "sì ho una opel corsa del 2014", "no", "Sara", "2"],
  ["la panda", "no", "forse", "sì", "Pietro", "1"],
  ["buongiorno", "la 500x", "no", "no", "Anna", "altro"],
  ["la yaris", "persona"],
  ["prezzo golf 2021?", "2", "no grazie", "no", "Marta"],
  ["stop"],
  ["salve"],
];
for (let giorno = 0; giorno < 28; giorno++) {
  const contatti = intero(2, 6);
  for (let k = 0; k < contatti; k++) {
    const ora = caso() < 0.45 ? intero(19, 22) : intero(8, 18);
    orologio = dataRoma(2027, 2, 1 + giorno, ora, intero(0, 59));
    await assistente.controlla();
    const tel = numero();
    const copione = copioni[intero(0, copioni.length - 1)];
    if (caso() < 0.75) {
      const premuto = caso() < 0.7;
      await assistente.chiamataPersa(tel, premuto);
      if (!premuto) continue;
    }
    for (const m of copione) {
      avanti(intero(1, 6));
      await assistente.messaggioCliente(tel, m);
    }
  }
}
orologio = dataRoma(2027, 3, 1, 9, 0);
await assistente.controlla();
console.log("Creato demo/eventi-demo.jsonl (febbraio 2027)");
