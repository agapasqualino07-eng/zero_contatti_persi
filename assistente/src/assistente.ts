// Il motore della conversazione. Riceve gli eventi (chiamata persa, messaggio del cliente,
// presa in carico del venditore, passare del tempo) e decide cosa mandare.
//
// Regole fisse:
// - il bot si presenta come assistente AI e ricorda STOP e PERSONA;
// - scrive per primo solo a chi ha premuto 1 (consenso) o ha scritto lui;
// - prezzi e disponibilità solo dal listino; se un dato manca lo dice e passa al venditore;
// - dopo STOP, PERSONA o la presa in carico del venditore, tace;
// - al massimo 3 follow-up, solo in orari decenti;
// - ogni consenso, STOP, PERSONA e passaggio viene registrato.
import { randomUUID } from "node:crypto";
import type { Agenda, Avvisi, WhatsApp } from "./porte.ts";
import type { Auto, Concessionaria, Conversazione, Evento, Fascia, Fase, Listino, TipoEvento, Venditore } from "./tipi.ts";
import { M, type MotivoPassaggio } from "./messaggi.ts";
import { cercaAuto, descriviAuto } from "./listino.ts";
import { comando, formatEuro, normalizza, normalizzaNumero, parole, sceltaNumero, siNo } from "./testo.ts";
import { dataRoma, descriviData, leggiOrari, partiRoma, proponiOrari } from "./tempo.ts";

const ORA = 3_600_000;
const FINESTRA_24H = 24 * ORA;
/** Attesa dopo l'ultimo messaggio del bot prima di ogni follow-up (1°, 2°, 3°). */
const ATTESE_FOLLOW_UP = [3 * ORA, 24 * ORA, 48 * ORA];
const MAX_AUTO_IN_ELENCO = 5;
const FASI_IN_CORSO: Fase[] = ["auto", "scegli_auto", "permuta", "permuta_dettagli", "finanziamento", "nome", "appuntamento"];

/** Parole di un "sì, mi interessa ancora" o "no, grazie" detti al messaggio di ripresa. */
const PAROLE_DI_RIPRESA = new Set([
  "si", "no", "certo", "ok", "okay", "mi", "interessa", "ancora", "grazie", "sicuro", "volentieri", "va", "bene",
  "perfetto", "non", "piu", "piu", "niente", "nulla", "ci", "sono", "sto", "cercando",
]);

const MARCHE_COMUNI = [
  "abarth", "alfa", "audi", "bmw", "chevrolet", "citroen", "cupra", "dacia", "ds", "fiat", "ford", "honda", "hyundai",
  "jeep", "kia", "lancia", "land", "mazda", "mercedes", "mini", "mitsubishi", "nissan", "opel", "peugeot", "porsche",
  "renault", "seat", "skoda", "smart", "suzuki", "tesla", "toyota", "volkswagen", "vw", "volvo",
];

/** Il testo descrive un'auto da dare in permuta? (anno, chilometri o una marca riconosciuta) */
function sembraUnAuto(testo: string, listino: Listino): boolean {
  const p = new Set(parole(testo));
  const marche = new Set([...MARCHE_COMUNI, ...listino.auto.map((a) => normalizza(a.marca).split(" ")[0])]);
  if ([...p].some((x) => marche.has(x))) return true;
  if (/€|\beuro\b/i.test(testo)) return false; // "ho 2000 euro di anticipo" non è un'auto
  if (/\b(19[89]\d|20[0-4]\d)\b/.test(testo)) return true; // "Panda 2012", "del 2015"
  // chilometri da auto, non distanze ("150000 km", "150.000 km", "150 mila km"; non "abito a 30 km")
  return /\b(\d{1,3}([.\s]\d{3})+|\d{4,})\s*(km|chilometri)\b|\b\d+\s*mila\b/i.test(testo);
}

/** "Sì, una Punto del 2012" -> "una Punto del 2012" */
function pulisciDettagli(testo: string): string {
  return testo.trim().replace(/^(s[iì]|certo|ok)(?=[\s,.:!-]|$)[\s,.:!-]*/i, "").slice(0, 200);
}

export type Dipendenze = {
  concessionaria: Concessionaria;
  listino: Listino;
  whatsapp: WhatsApp;
  agenda: Agenda;
  avvisi: Avvisi;
  adesso?: () => Date;
  /** Chiamato a ogni evento registrato (es. per salvarlo su file o database). */
  suEvento?: (e: Evento) => void;
  /**
   * "audit": periodo di prova di 14 giorni. Le chiamate deviate vengono solo contate:
   * nessun messaggio al cliente, nessun avviso al venditore.
   */
  modalita?: "attivo" | "audit";
};

export class Assistente {
  conversazioni = new Map<string, Conversazione>(); // per numero di telefono: l'ultima conversazione
  eventi: Evento[] = [];
  private d: Dipendenze;

  constructor(d: Dipendenze) {
    this.d = d;
  }

  /** Lo stesso cliente può arrivare come "+39 333…" dalla chiamata e "39333…" da WhatsApp: stessa conversazione. */
  private chiave(telefono: string) {
    return normalizzaNumero(telefono) || telefono;
  }

  /** La conversazione in corso con questo numero, comunque sia scritto. */
  conversazione(telefono: string): Conversazione | undefined {
    return this.conversazioni.get(this.chiave(telefono));
  }

  private get adesso() {
    return this.d.adesso ? this.d.adesso() : new Date();
  }

  aggiornaListino(listino: Listino) {
    this.d.listino = listino;
  }

  // ---------- Eventi in ingresso ----------

  /** Chiamata senza risposta deviata al numero virtuale. `premuto1` = il cliente ha dato il consenso. */
  async chiamataPersa(telefono: string, premuto1: boolean) {
    const audit = this.d.modalita === "audit";
    this.registra("chiamata_persa", telefono, undefined, audit ? { premuto1: false, audit } : { premuto1 });
    if (audit) return;
    if (!premuto1) {
      await this.d.avvisi.avvisaVenditore(this.venditoreDiTurno(), `Chiamata persa da ${telefono}. Non ha chiesto di essere ricontattato su WhatsApp: richiamalo tu.`);
      return;
    }
    const esistente = this.conversazioni.get(this.chiave(telefono));
    if (esistente && (esistente.fase === "venditore" || esistente.fase === "confermato")) {
      // Ha già un venditore o una visita: niente nuovo giro del bot, solo avviso.
      const visita = esistente.fase === "confermato" && esistente.appuntamento ? ` Ha una visita fissata ${descriviData(esistente.appuntamento.inizio)}.` : "";
      await this.d.avvisi.avvisaVenditore(this.venditoreDi(esistente), `${esistente.nome ?? telefono} (${telefono}) ha richiamato e ha premuto 1.${visita} Ricontattalo tu.`);
      return;
    }
    // Negli altri casi (nessuna conversazione, percorso a metà, STOP precedente) il tasto 1
    // è un nuovo consenso esplicito: si riparte da capo e il consenso viene registrato.
    const c = this.nuovaConversazione(telefono, "chiamata");
    this.registra("consenso", telefono, c.id, { origine: "chiamata", metodo: "tasto 1 dopo chiamata persa" });
    await this.d.whatsapp.inviaTemplate(telefono, "primo_contatto", [this.d.concessionaria.nome]);
    this.dopoMessaggioBot(c, "template primo_contatto");
  }

  /** Messaggio WhatsApp in arrivo dal cliente. */
  async messaggioCliente(telefono: string, testo: string, nomeProfilo?: string) {
    if (this.d.modalita === "audit") return; // durante l'audit WhatsApp resta al concessionario
    let c = this.conversazioni.get(this.chiave(telefono));
    const nuova = !c;
    if (!c) {
      c = this.nuovaConversazione(telefono, "whatsapp");
      this.registra("consenso", telefono, c.id, { origine: "whatsapp", metodo: "il cliente ha scritto per primo" });
    }
    this.registra("messaggio_cliente", telefono, c.id, { testo });
    const primoMessaggio = !c.ultimoMessaggioCliente;
    c.ultimoMessaggioCliente = this.adesso;
    if (nomeProfilo && !c.nome) c.nome = nomeProfilo;

    // Il bot tace: inoltra al venditore e basta. Uno STOP però va sempre registrato.
    if (c.fase === "venditore") {
      if (comando(testo) === "stop") {
        c.fase = "stop";
        this.registra("stop", telefono, c.id);
        await this.d.avvisi.avvisaVenditore(this.venditoreDi(c), `${c.nome ?? telefono} (${telefono}) ha scritto STOP: non vuole più ricevere messaggi. Non scrivergli su WhatsApp.`);
        await this.rispondi(c, M.stop);
        return;
      }
    }
    if (c.fase === "stop" || c.fase === "venditore") {
      await this.d.avvisi.avvisaVenditore(this.venditoreDi(c), `Messaggio da ${c.nome ?? telefono} (${telefono}): «${testo}»`);
      return;
    }

    const cmd = comando(testo);
    if (cmd === "stop") {
      c.fase = "stop";
      this.registra("stop", telefono, c.id);
      await this.rispondi(c, M.stop);
      return;
    }
    if (cmd === "persona") {
      this.registra("persona", telefono, c.id);
      await this.passaAlVenditore(c, "persona");
      return;
    }

    const risposte: string[] = [];
    if (nuova) risposte.push(M.presentazione(this.d.concessionaria.nome));
    if (c.attesaRipresa) {
      // Il template chiedeva "se le interessa ancora, mi risponda". Solo un sì o un no "nudi" rispondono al template:
      // qualsiasi altro messaggio (un'auto, un nome, una domanda) si gestisce come sempre.
      c.attesaRipresa = false;
      const p = parole(testo);
      if (p.length > 0 && p.every((w) => PAROLE_DI_RIPRESA.has(w))) {
        const noSecco = /^(no|no grazie|grazie no)$/.test(normalizza(testo));
        const domandaSiNo = c.fase === "permuta" || c.fase === "finanziamento";
        if (noSecco && domandaSiNo) {
          // un "no" secco a una domanda sì/no (permuta, finanziamento) è la risposta alla domanda: si prosegue sotto
        } else if (noSecco || p.some((w) => ["non", "no", "niente", "nulla"].includes(w))) {
          // "non mi interessa più": lo si dice al venditore, che decide se richiamarlo
          await this.passaAlVenditore(c, "non_interessato");
          return;
        } else {
          // "sì", "mi interessa ancora", "ok": si ripete la domanda in sospeso
          await this.richiedi(c, risposte);
          if (risposte.length > 0) await this.rispondi(c, risposte.join("\n\n"));
          return;
        }
      }
    }
    await this.avanza(c, testo, risposte, primoMessaggio);
    if (risposte.length > 0) await this.rispondi(c, risposte.join("\n\n"));
  }

  /** Il venditore ha preso la chat: da qui il bot non scrive più. */
  async venditorePrende(telefono: string) {
    const c = this.conversazioni.get(this.chiave(telefono));
    if (!c) return;
    c.fase = "venditore";
    this.registra("presa_in_carico", telefono, c.id);
  }

  /** Da chiamare a intervalli regolari (es. ogni 5 minuti): follow-up e promemoria. */
  async controlla() {
    const ora = this.adesso;
    for (const c of this.conversazioni.values()) {
      await this.forsePromemoria(c, ora);
      await this.forseFollowUp(c, ora);
    }
  }

  // ---------- La conversazione ----------

  private async avanza(c: Conversazione, testo: string, out: string[], primoMessaggio: boolean) {
    const laterale = this.domandaLaterale(c, testo);
    if (laterale) out.push(laterale);
    // Domanda laterale (prezzo, indirizzo) a metà percorso: risponde e ripete la domanda in sospeso,
    // senza contarla come risposta non capita.
    if (laterale && c.fase === "confermato") return; // visita già fissata: basta la risposta
    if (laterale && c.fase !== "auto" && !this.rispondeAllaFase(c, testo)) {
      await this.richiedi(c, out);
      return;
    }

    switch (c.fase) {
      case "auto": {
        const trovate = cercaAuto(this.d.listino, testo);
        if (trovate.length === 0) {
          // il primo messaggio spesso è "buongiorno", e una domanda laterale ha già avuto risposta: nessun errore
          if (laterale || primoMessaggio) {
            out.push(M.chiediAuto);
          } else {
            await this.fallito(c, out, M.autoNonTrovata);
          }
          return;
        }
        const disponibili = trovate.filter((a) => a.stato === "Disponibile");
        if (disponibili.length === 0) {
          out.push(M.nonDisponibile(trovate[0]));
          return;
        }
        if (disponibili.length === 1) {
          this.sceltaAuto(c, disponibili[0], out);
          return;
        }
        const elenco = disponibili.slice(0, MAX_AUTO_IN_ELENCO);
        c.opzioniAuto = elenco.map((a) => a.codice);
        c.fase = "scegli_auto";
        out.push(M.sceltaAuto(elenco, disponibili.length > elenco.length));
        return;
      }

      case "scegli_auto": {
        const codici = c.opzioniAuto ?? [];
        const n = sceltaNumero(testo, codici.length);
        if (n !== undefined) {
          // Il listino può essere cambiato dopo l'elenco: si controlla l'auto scelta, per posizione.
          const scelta = this.auto(codici[n - 1]);
          if (!scelta || scelta.stato !== "Disponibile") {
            c.opzioniAuto = undefined;
            c.fase = "auto";
            out.push(M.nonPiuDisponibile);
            return;
          }
          this.sceltaAuto(c, scelta, out);
          return;
        }
        // Forse ha scritto un altro modello: ricomincia la ricerca.
        if (cercaAuto(this.d.listino, testo).length > 0) {
          c.fase = "auto";
          await this.avanza(c, testo, out, false);
          return;
        }
        await this.fallito(c, out, M.nonCapitoNumero);
        return;
      }

      case "permuta": {
        const r = siNo(testo);
        if (r === false) {
          c.permuta = false;
          c.tentativiFalliti = 0;
          c.fase = "finanziamento";
          out.push(M.chiediFinanziamento);
          return;
        }
        // "sì" con i dati dell'auto nello stesso messaggio, o direttamente i dati
        const dettagli = sembraUnAuto(testo, this.d.listino);
        if (r === true || dettagli) {
          c.permuta = true;
          c.tentativiFalliti = 0;
          if (dettagli) {
            c.permutaDettagli = pulisciDettagli(testo);
            c.fase = "finanziamento";
            out.push(M.permutaRegistrata, M.chiediFinanziamento);
          } else {
            c.fase = "permuta_dettagli";
            out.push(M.chiediDettagliPermuta);
          }
          return;
        }
        await this.fallito(c, out, M.nonCapito);
        return;
      }

      case "permuta_dettagli": {
        c.permutaDettagli = pulisciDettagli(testo);
        c.fase = "finanziamento";
        out.push(M.permutaRegistrata, M.chiediFinanziamento);
        return;
      }

      case "finanziamento": {
        const r = siNo(testo);
        if (r === undefined) {
          await this.fallito(c, out, M.nonCapito);
          return;
        }
        c.finanziamento = r;
        c.tentativiFalliti = 0;
        if (r && this.autoDi(c)?.finanziabile === false) out.push(M.finanziamentoNonPrevisto);
        else out.push(r ? M.finanziamentoSi : M.finanziamentoNo);
        await this.versoAppuntamento(c, out);
        return;
      }

      case "nome": {
        const nome = testo.trim().replace(/^(mi chiamo|sono)\s+/i, "").slice(0, 60);
        if (!nome) {
          out.push(M.chiediNome);
          return;
        }
        c.nome = nome;
        await this.versoAppuntamento(c, out);
        return;
      }

      case "appuntamento": {
        const orari = c.orariProposti ?? [];
        if (normalizza(testo) === "altro") {
          await this.passaAlVenditore(c, "orario", out);
          return;
        }
        const n = sceltaNumero(testo, orari.length);
        if (n === undefined) {
          await this.fallito(c, out, M.nonCapitoNumero);
          return;
        }
        if (orari[n - 1].inizio.getTime() < this.adesso.getTime() + 30 * 60_000) {
          out.push(M.orarioPassato);
          await this.versoAppuntamento(c, out);
          return;
        }
        await this.prenota(c, orari[n - 1], out);
        return;
      }

      case "confermato": {
        if (/^(grazie|ok|perfetto|va bene|ottimo|a presto|grazie mille|ok grazie|perfetto grazie)$/.test(normalizza(testo))) {
          out.push("Grazie a lei, a presto.");
          return;
        }
        await this.passaAlVenditore(c, "dopo_visita", out);
        return;
      }
    }
  }

  private sceltaAuto(c: Conversazione, a: Auto, out: string[]) {
    c.autoScelta = a.codice;
    c.opzioniAuto = undefined;
    c.tentativiFalliti = 0;
    c.fase = "permuta";
    out.push(M.schedaAuto(a), M.chiediPermuta);
  }

  private async versoAppuntamento(c: Conversazione, out: string[]) {
    if (!c.nome) {
      c.fase = "nome";
      out.push(M.chiediNome);
      return;
    }
    const v = this.venditoreDi(c);
    const orario = v ? leggiOrari(v.orari) : undefined;
    if (!v || !orario) {
      await this.passaAlVenditore(c, "orario", out);
      return;
    }
    const da = this.adesso;
    const a = new Date(da.getTime() + 11 * 24 * ORA);
    const occupato = await this.d.agenda.occupato(v, da, a);
    const fasce = proponiOrari(da, orario, occupato, this.d.concessionaria.durataVisitaMin);
    if (fasce.length === 0) {
      await this.passaAlVenditore(c, "orario", out);
      return;
    }
    c.orariProposti = fasce;
    c.venditoreProposto = v.nome;
    c.fase = "appuntamento";
    out.push(M.proponiOrari(v.nome, fasce.map((f) => descriviData(f.inizio))));
  }

  private async prenota(c: Conversazione, fascia: Fascia, out: string[]) {
    // Si prenota con il venditore nominato nella proposta; se nel frattempo non c'è più, decide una persona.
    const v = this.d.listino.venditori.find((x) => x.nome === c.venditoreProposto);
    if (!v) {
      await this.passaAlVenditore(c, "orario", out);
      return;
    }
    // L'orario potrebbe essere stato occupato nel frattempo.
    const occupato = await this.d.agenda.occupato(v, fascia.inizio, fascia.fine);
    if (occupato.length > 0) {
      out.push("Questo orario nel frattempo è stato occupato.");
      await this.versoAppuntamento(c, out);
      return;
    }
    const idEvento = await this.d.agenda.creaVisita(v, fascia, `Visita: ${c.nome ?? c.telefono}`, this.riepilogo(c, fascia));
    c.appuntamento = { ...fascia, venditore: v.nome, idEvento };
    c.fase = "confermato";
    const a = this.autoDi(c);
    this.registra("appuntamento", c.telefono, c.id, {
      inizio: fascia.inizio.toISOString(), venditore: v.nome, nome: c.nome ?? "", auto: a ? descriviAuto(a) : "",
    });

    // Promemoria il giorno prima alle 18, se c'è tempo.
    const p = partiRoma(fascia.inizio);
    const quando = dataRoma(p.anno, p.mese, p.giorno - 1, 18, 0);
    const conPromemoria = quando > this.adesso;
    if (conPromemoria) c.appuntamento.promemoriaAlle = quando;

    out.push(M.confermato(descriviData(fascia.inizio), this.d.concessionaria.nome, this.d.concessionaria.indirizzo, conPromemoria));
    await this.d.avvisi.avvisaVenditore(v, this.riepilogo(c, fascia));
  }

  private async passaAlVenditore(c: Conversazione, motivo: MotivoPassaggio, out?: string[]) {
    const testo = M.passaggioVenditore(motivo);
    if (out) out.push(testo);
    else await this.rispondi(c, testo);
    const eraConfermato = c.fase === "confermato";
    c.fase = "venditore";
    this.registra("passaggio_venditore", c.telefono, c.id, { motivo });
    const motivoAvviso = {
      persona: "Il cliente ha chiesto di parlare con una persona.",
      dubbio: "L'assistente non ha capito la richiesta: serve un venditore.",
      orario: "Da fissare l'orario della visita.",
      dopo_visita: "Il cliente ha scritto dopo aver prenotato la visita.",
      non_interessato: "Al messaggio di ripresa il cliente ha risposto che non è più interessato. Decidi tu se richiamarlo.",
    }[motivo];
    await this.d.avvisi.avvisaVenditore(this.venditoreDi(c), `${motivoAvviso}\n\n${this.riepilogo(c, eraConfermato ? c.appuntamento : undefined)}`);
  }

  /** Domanda non capita: al secondo tentativo il cliente passa al venditore. */
  private async fallito(c: Conversazione, out: string[], richiesta: string) {
    c.tentativiFalliti++;
    if (c.tentativiFalliti >= 2) {
      await this.passaAlVenditore(c, "dubbio", out);
      return;
    }
    out.push(richiesta);
  }

  /** Prezzo o indirizzo chiesti in mezzo alla conversazione. */
  private domandaLaterale(c: Conversazione, testo: string): string | undefined {
    const n = ` ${normalizza(testo)} `;
    if (/ (dove siete|indirizzo|dove si trova|dove vi trovo) /.test(n)) {
      return M.indirizzo(this.d.concessionaria.nome, this.d.concessionaria.indirizzo);
    }
    if (c.autoScelta && / (prezzo|quanto costa|costo|quanto viene) /.test(n)) {
      const a = this.auto(c.autoScelta);
      if (a) return a.prezzo !== undefined ? `La ${descriviAuto(a)} costa ${formatEuro(a.prezzo)}.` : M.schedaAuto(a);
    }
    return undefined;
  }

  // ---------- Follow-up e promemoria ----------

  private async forseFollowUp(c: Conversazione, ora: Date) {
    if (!FASI_IN_CORSO.includes(c.fase) || c.followUp >= ATTESE_FOLLOW_UP.length || !c.ultimoMessaggioBot) return;
    if (c.ultimoMessaggioCliente && c.ultimoMessaggioCliente > c.ultimoMessaggioBot) return; // tocca al bot, non è un silenzio
    if (ora.getTime() - c.ultimoMessaggioBot.getTime() < ATTESE_FOLLOW_UP[c.followUp]) return;
    const h = partiRoma(ora).ora;
    if (h < 9 || h >= 20) return; // niente messaggi di sera o di notte: riprova al prossimo controllo

    if (!this.inFinestra(c, ora)) {
      // fuori dalla finestra di 24 ore si può scrivere solo con un template approvato
      c.followUp++;
      this.registra("follow_up", c.telefono, c.id, { numero: c.followUp });
      await this.d.whatsapp.inviaTemplate(c.telefono, "ripresa_contatto", [this.d.concessionaria.nome]);
      this.dopoMessaggioBot(c, "template ripresa_contatto");
      c.attesaRipresa = true;
      return;
    }
    const out: string[] = [];
    await this.richiedi(c, out);
    if (!FASI_IN_CORSO.includes(c.fase)) {
      // per esempio niente orari liberi: il cliente è passato al venditore, il messaggio non è un follow-up
      await this.rispondi(c, out.join("\n\n"));
      return;
    }
    c.followUp++;
    this.registra("follow_up", c.telefono, c.id, { numero: c.followUp });
    await this.rispondi(c, M.followUp(out.join("\n\n")));
  }

  private async forsePromemoria(c: Conversazione, ora: Date) {
    // Solo a visita confermata: se la chat è passata al venditore (o STOP), il promemoria non parte.
    const quando = c.appuntamento?.promemoriaAlle;
    if (c.fase !== "confermato" || !c.appuntamento || !quando || c.promemoriaInviato || ora < quando || ora >= c.appuntamento.inizio) return;
    c.promemoriaInviato = true;
    this.registra("promemoria", c.telefono, c.id);
    await this.d.whatsapp.inviaTemplate(c.telefono, "promemoria_visita", [
      this.d.concessionaria.nome, descriviData(c.appuntamento.inizio), this.d.concessionaria.indirizzo,
    ]);
    this.dopoMessaggioBot(c, "template promemoria_visita");
  }

  /** Il messaggio contiene anche una risposta alla domanda in sospeso? */
  private rispondeAllaFase(c: Conversazione, testo: string): boolean {
    switch (c.fase) {
      case "permuta":
      case "finanziamento":
        return siNo(testo) !== undefined;
      case "scegli_auto":
        return sceltaNumero(testo, c.opzioniAuto?.length ?? 0) !== undefined;
      case "appuntamento":
        return sceltaNumero(testo, c.orariProposti?.length ?? 0) !== undefined;
      default:
        return false;
    }
  }

  /** Ripete la domanda in sospeso. Per la visita ricalcola gli orari: quelli proposti prima potrebbero essere passati. */
  private async richiedi(c: Conversazione, out: string[]) {
    if (c.fase === "appuntamento") {
      await this.versoAppuntamento(c, out);
      return;
    }
    const domanda = this.domandaCorrente(c);
    if (domanda) out.push(domanda);
  }

  private domandaCorrente(c: Conversazione): string {
    switch (c.fase) {
      case "scegli_auto": return "Quale auto le interessa? Risponda con il numero dell'elenco.";
      case "permuta": return M.chiediPermuta;
      case "permuta_dettagli": return M.chiediDettagliPermuta;
      case "finanziamento": return M.chiediFinanziamento;
      case "nome": return M.chiediNome;
      case "auto": return M.chiediAuto;
      default: return "";
    }
  }

  // ---------- Utilità ----------

  private nuovaConversazione(telefono: string, origine: Conversazione["origine"]): Conversazione {
    const c: Conversazione = {
      id: `conv-${randomUUID()}`, telefono, origine, fase: "auto", aperta: this.adesso, followUp: 0, tentativiFalliti: 0,
    };
    this.conversazioni.set(this.chiave(telefono), c);
    return c;
  }

  private inFinestra(c: Conversazione, ora: Date) {
    return !!c.ultimoMessaggioCliente && ora.getTime() - c.ultimoMessaggioCliente.getTime() < FINESTRA_24H;
  }

  private async rispondi(c: Conversazione, testo: string) {
    // Testo libero solo dentro la finestra di 24 ore: qui c'è sempre, perché rispondiamo a un messaggio.
    await this.d.whatsapp.inviaTesto(c.telefono, testo);
    this.dopoMessaggioBot(c, testo);
  }

  private dopoMessaggioBot(c: Conversazione, testo: string) {
    c.ultimoMessaggioBot = this.adesso;
    this.registra("messaggio_bot", c.telefono, c.id, { testo });
  }

  private auto(codice: string) {
    return this.d.listino.auto.find((a) => a.codice === codice);
  }

  private venditoreDiTurno(): Venditore | undefined {
    return this.d.listino.venditori[0];
  }

  private autoDi(c: Conversazione): Auto | undefined {
    return c.autoScelta ? this.auto(c.autoScelta) : undefined;
  }

  private venditoreDi(c: Conversazione): Venditore | undefined {
    const a = this.autoDi(c);
    return this.d.listino.venditori.find((v) => v.nome === a?.venditore) ?? this.venditoreDiTurno();
  }

  private riepilogo(c: Conversazione, visita?: Fascia): string {
    const a = this.autoDi(c);
    const auto = a
      ? `${descriviAuto(a)} (cod. ${a.codice}), ${a.prezzo !== undefined ? formatEuro(a.prezzo) : "prezzo non in listino"}`
      : "non indicata";
    const siNoTesto = (b?: boolean) => (b === undefined ? "non chiesto" : b ? "sì" : "no");
    return [
      "Nuovo cliente da Zero contatti persi",
      `Nome: ${c.nome ?? "non indicato"}`,
      `Telefono: ${c.telefono}`,
      `Arrivato da: ${c.origine === "chiamata" ? "chiamata persa, ha premuto 1" : "messaggio WhatsApp"}`,
      `Auto: ${auto}`,
      `Permuta: ${c.permuta ? `sì${c.permutaDettagli ? `, ${c.permutaDettagli}` : ""}` : siNoTesto(c.permuta)}`,
      `Finanziamento: ${siNoTesto(c.finanziamento)}`,
      `Visita: ${visita ? descriviData(visita.inizio) : "da fissare"}`,
    ].join("\n");
  }

  private registra(tipo: TipoEvento, telefono: string, conversazione?: string, dettagli?: Evento["dettagli"]) {
    const e: Evento = { quando: this.adesso, tipo, telefono, conversazione, dettagli };
    this.eventi.push(e);
    this.d.suEvento?.(e);
  }
}
