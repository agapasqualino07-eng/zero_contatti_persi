// Simulatore da terminale: fai finta di essere un cliente e vedi cosa farebbe l'assistente.
// Uso: npm run simula            (usa demo/listino-demo.xlsx)
//      npm run simula -- mio.xlsx
import { createInterface } from "node:readline/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Assistente } from "../src/assistente.ts";
import { aggiungiEvento } from "../src/archivio.ts";
import { leggiListino } from "../src/listino.ts";
import { leggiConcessionaria } from "../src/config.ts";
import { testoTemplate } from "../src/messaggi.ts";
import { Registro, agendaFinta, avvisiFinti, whatsappFinto, type Uscita } from "../src/porte.ts";
import { reportInTesto, reportMensile } from "../src/report.ts";
import { descriviData, partiRoma } from "../src/tempo.ts";

const percorso = process.argv[2] ?? fileURLToPath(new URL("./listino-demo.xlsx", import.meta.url));
if (!existsSync(percorso)) {
  console.error(`File non trovato: ${percorso}\nCrea il listino di prova con: npm run demo:listino`);
  process.exit(1);
}
const listino = await leggiListino(percorso);
for (const a of listino.avvisi) console.log(`! ${a}`);

let orologio = new Date();
const registro = new Registro();
registro.ascoltatore = (u: Uscita) => {
  if (u.tipo === "testo") console.log(`\n[WhatsApp → cliente]\n${u.testo}`);
  if (u.tipo === "template") console.log(`\n[WhatsApp → cliente, template «${u.nome}»]\n${u.testo}`);
  if (u.tipo === "avviso") console.log(`\n[Avviso → ${u.venditore}]\n${u.testo}`);
  if (u.tipo === "visita") console.log(`\n[Agenda di ${u.venditore}] ${u.titolo}, ${descriviData(u.fascia.inizio)}`);
};

const assistente = new Assistente({
  concessionaria: leggiConcessionaria(fileURLToPath(new URL("./concessionaria-demo.json", import.meta.url))),
  listino,
  whatsapp: whatsappFinto(registro, testoTemplate),
  agenda: agendaFinta(registro),
  avvisi: avvisiFinti(registro),
  adesso: () => orologio,
  // Gli eventi finiscono qui: poi puoi provare il report con npm run report -- --eventi dati/eventi-simulatore.jsonl ...
  suEvento: (e) => aggiungiEvento(fileURLToPath(new URL("../dati/eventi-simulatore.jsonl", import.meta.url)), e),
});

const CLIENTE = "+39 000 1234567";
console.log(`
Simulatore di Zero contatti persi. Sei il cliente ${CLIENTE}. ${listino.auto.length} auto nel listino.
Comandi:
  /chiama        chiamata persa, il cliente preme 1
  /chiama-no     chiamata persa, il cliente non preme nulla
  /venditore     il venditore prende la chat
  /avanti 3h     fa passare il tempo (h = ore, g = giorni) e lancia follow-up e promemoria
  /report        report del mese
  /esci
Qualsiasi altro testo è un messaggio WhatsApp del cliente.
Ora simulata: ${descriviData(orologio)}`);

const rl = createInterface({ input: process.stdin });
const interattivo = process.stdin.isTTY;
const prompt = () => process.stdout.write("\nTu> ");
prompt();
for await (const grezza of rl) {
  const riga = grezza.trim();
  if (!interattivo) console.log(riga); // da script: mostra cosa "scrive" il cliente
  if (!riga) {
    prompt();
    continue;
  }
  if (riga === "/esci") break;
  if (riga === "/chiama") await assistente.chiamataPersa(CLIENTE, true);
  else if (riga === "/chiama-no") await assistente.chiamataPersa(CLIENTE, false);
  else if (riga === "/venditore") {
    await assistente.venditorePrende(CLIENTE);
    console.log("(il venditore ha preso la chat: l'assistente tace)");
  } else if (riga.startsWith("/avanti")) {
    const m = /(\d+)\s*([hg])/.exec(riga);
    if (!m) {
      console.log("Esempio: /avanti 3h oppure /avanti 1g");
      continue;
    }
    const fine = orologio.getTime() + Number(m[1]) * (m[2] === "h" ? 1 : 24) * 3_600_000;
    // controlla ogni 15 minuti del periodo saltato, come farebbe il server
    while (orologio.getTime() < fine) {
      orologio = new Date(Math.min(fine, orologio.getTime() + 15 * 60_000));
      await assistente.controlla();
    }
    console.log(`\n(ora simulata: ${descriviData(orologio)})`);
  } else if (riga === "/report") {
    const p = partiRoma(orologio);
    console.log(reportInTesto(reportMensile(assistente.eventi, p.anno, p.mese)));
  } else {
    await assistente.messaggioCliente(CLIENTE, riga);
  }
  prompt();
}
rl.close();
