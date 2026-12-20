// Strumenti comuni ai test: listino finto in memoria, orologio controllabile, assistente con fornitori finti.
import { Assistente } from "../src/assistente.ts";
import { listinoDaRighe } from "../src/listino.ts";
import { testoTemplate } from "../src/messaggi.ts";
import { Registro, agendaFinta, avvisiFinti, whatsappFinto } from "../src/porte.ts";
import { dataRoma } from "../src/tempo.ts";
import type { Fascia, Listino } from "../src/tipi.ts";

export const INTESTAZIONE_AUTO = [
  "Codice interno", "Stato", "Marca", "Modello", "Versione", "Anno", "Km", "Alimentazione", "Cambio",
  "Prezzo (€)", "Finanziabile", "Link annuncio", "Venditore", "Note interne (mai comunicate ai clienti)",
];
export const INTESTAZIONE_VENDITORI = ["Nome venditore", "Telefono WhatsApp", "Giorni e orari", "Note"];
export const SEGRETO = "MARGINE-SEGRETO-1500";

export function listinoProva(orariMarco = "Lun-Sab 9:00-13:00, 15:30-19:30"): Listino {
  return listinoDaRighe(
    [
      INTESTAZIONE_AUTO,
      ["ESEMPIO-1", "Disponibile", "Volkswagen", "Golf", "esempio", 2018, 1, "Diesel", "Manuale", 1, "Sì", null, "ESEMPIO-1 Mario Rossi", null],
      ["A101", "Disponibile", "Volkswagen", "Golf", "1.6 TDI Business", 2018, 98000, "Diesel", "Manuale", 12900, "Sì", null, "Marco", SEGRETO],
      ["A102", "Disponibile", "Volkswagen", "Golf", "1.5 TSI Life", 2021, 41000, "Benzina", "Automatico", "21.500 €", "Sì", null, "Giulia", SEGRETO],
      ["A103", "Disponibile", "Fiat", "Panda", "1.2 Easy", 2019, 63000, "Benzina", "Manuale", null, "Sì", null, "Marco", SEGRETO],
      ["A105", "Prenotata", "Toyota", "Yaris", "1.5 Hybrid", 2022, 28000, "Ibrida", "Automatico", 18900, "Sì", null, "Marco", SEGRETO],
      ["A106", "Venduta", "Ford", "Fiesta", "1.1 Plus", 2019, 54000, "Benzina", "Manuale", 10900, "Sì", null, "Giulia", SEGRETO],
      ["A107", "Disponibile", "Jeep", "Renegade", "1.0 T3", 2020, 66000, "Benzina", "Manuale", 17800, "No", null, "Marco", SEGRETO],
      ["A108", "Boh", "Opel", "Corsa", "1.2", 2017, 90000, "Benzina", "Manuale", 7900, "Sì", null, "Marco", SEGRETO],
      [null, null, null, null, null, null, null, null, null, null, null, null, null, null],
    ],
    [
      INTESTAZIONE_VENDITORI,
      ["ESEMPIO-1 Mario Rossi", "+39 333 1234567", "Lun-Sab 9:00-19:00", null],
      ["Marco", "+39 000 0000001", orariMarco, null],
      ["Giulia", "+39 000 0000002", "Lun-Ven 9-13, 15-19; Sab 9-13", null],
    ],
  );
}

export const CLIENTE = "+39 000 1234567";

/** Crea un assistente con orologio fermo su un orario di Roma (default: lunedì 21/12/2026 alle 10:00). */
export function prepara(opz: { listino?: Listino; ora?: Date; occupato?: Record<string, Fascia[]>; modalita?: "attivo" | "audit" } = {}) {
  const orologio = { ora: opz.ora ?? dataRoma(2026, 12, 21, 10, 0) };
  const registro = new Registro();
  const assistente = new Assistente({
    concessionaria: { nome: "Auto Prova", indirizzo: "Via Prova 1, Catania", durataVisitaMin: 45 },
    listino: opz.listino ?? listinoProva(),
    whatsapp: whatsappFinto(registro, testoTemplate),
    agenda: agendaFinta(registro, opz.occupato),
    avvisi: avvisiFinti(registro),
    adesso: () => orologio.ora,
    modalita: opz.modalita,
  });
  const avanti = async (ore: number, passoMin = 15) => {
    const fine = orologio.ora.getTime() + ore * 3_600_000;
    while (orologio.ora.getTime() < fine) {
      orologio.ora = new Date(Math.min(fine, orologio.ora.getTime() + passoMin * 60_000));
      await assistente.controlla();
    }
  };
  /** Manda un messaggio e restituisce il testo delle risposte al cliente (il registro resta intatto). */
  const scrivi = async (testo: string) => {
    const da = registro.uscite.length;
    await assistente.messaggioCliente(CLIENTE, testo);
    return registro.uscite.slice(da).filter((u) => u.tipo === "testo" || u.tipo === "template").map((u) => u.testo).join("\n---\n");
  };
  return { assistente, registro, orologio, avanti, scrivi };
}
