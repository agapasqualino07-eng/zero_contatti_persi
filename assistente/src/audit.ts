// Audit gratuito di 14 giorni: si contano i contatti persi, senza rispondere a nessuno.
//
// Due fonti di dati, anche insieme:
// 1. il registro chiamate esportato dal centralino o dall'operatore (CSV), con eventuali messaggi WhatsApp;
// 2. le chiamate deviate al nostro numero in modalità audit (eventi "chiamata_persa" con audit = true).
//
// Il risultato è un report da portare in sede e un riepilogo (JSON) che il report mensile usa come "prima".
import type { Concessionaria, Evento } from "./tipi.ts";
import { aperto, dataBreve, dataIso, dataRoma, isoInItaliano, leggiOrari, partiRoma } from "./tempo.ts";
import { formatEuro, normalizza, normalizzaNumero } from "./testo.ts";
import { durata, esc, grafico, n, pagina, pct, riquadri, tabella } from "./documento.ts";

export type Contatto = {
  quando: Date;
  numero: string; // normalizzato; "" se anonimo
  canale: "chiamata" | "whatsapp";
  direzione: "entrata" | "uscita";
  /** Solo chiamate in entrata: qualcuno ha risposto? */
  risposta: boolean;
};

// ---------- Lettura del registro CSV ----------

function dividiRiga(riga: string, sep: string): string[] {
  const out: string[] = [];
  let cur = "", virgolette = false;
  for (let i = 0; i < riga.length; i++) {
    const ch = riga[i];
    if (ch === '"') {
      if (virgolette && riga[i + 1] === '"') { cur += '"'; i++; } else virgolette = !virgolette;
    } else if (ch === sep && !virgolette) { out.push(cur.trim()); cur = ""; } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

function leggiData(data: string, ora: string): Date | undefined {
  let a: number, m: number, g: number;
  const it = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/.exec(data.trim());
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data.trim());
  if (it) { g = +it[1]; m = +it[2]; a = +it[3] < 100 ? 2000 + +it[3] : +it[3]; }
  else if (iso) { a = +iso[1]; m = +iso[2]; g = +iso[3]; }
  else return undefined;
  const o = /^(\d{1,2})[:.](\d{2})(?:[:.](\d{2})(?:\.\d+)?)?$/.exec(ora.trim());
  if (!o || m < 1 || m > 12 || g < 1 || g > 31 || +o[1] > 23 || +o[2] > 59) return undefined;
  const d = dataRoma(a, m, g, +o[1], +o[2]);
  return new Date(d.getTime() + Number(o[3] ?? 0) * 1000);
}

/**
 * Legge un CSV con intestazione. Colonne (il nome conta, l'ordine no; separatore ; oppure ,):
 * data (gg/mm/aaaa o aaaa-mm-gg), ora (hh:mm), numero, direzione (entrata/uscita), esito (risposta/persa),
 * canale (chiamata/whatsapp, facoltativo). Accetta anche una colonna unica "data e ora".
 */
export function leggiRegistroCsv(testo: string): { contatti: Contatto[]; avvisi: string[] } {
  const righe = testo.replace(/^\uFEFF/, "").split(/\r?\n/).filter((r) => r.trim());
  if (righe.length === 0) return { contatti: [], avvisi: ["Il file è vuoto."] };
  const sep = (righe[0].match(/;/g)?.length ?? 0) >= (righe[0].match(/,/g)?.length ?? 0) ? ";" : ",";
  const intest = dividiRiga(righe[0], sep).map((h) => normalizza(h));
  // Priorità all'ordine dei nomi: prima i nomi esatti, poi quelli che iniziano così.
  const col = (...nomi: string[]) => {
    for (const x of nomi) { const i = intest.indexOf(x); if (i >= 0) return i; }
    for (const x of nomi) { const i = intest.findIndex((h) => h.startsWith(x)); if (i >= 0) return i; }
    return -1;
  };
  const iDataOra = col("data e ora", "data ora", "dataora", "timestamp");
  const iData = col("data", "giorno");
  const iOra = col("ora", "orario");
  // Centralini con due colonne: in entrata conta chi chiama, in uscita chi è stato chiamato (il cliente).
  const iChiamante = col("numero chiamante", "chiamante", "da numero");
  const iChiamato = col("numero chiamato", "chiamato", "destinatario", "a numero");
  const dueColonne = iChiamante >= 0 && iChiamato >= 0;
  const iNumero = dueColonne ? iChiamante : col("numero", "telefono", "cliente", "contatto", "chiamante", "chiamato");
  const iDir = col("direzione", "tipo", "verso");
  const iEsito = col("esito", "stato", "risultato");
  const iCanale = col("canale");
  const avvisi: string[] = [];
  if (iNumero < 0 || (iDataOra < 0 && (iData < 0 || iOra < 0))) {
    return { contatti: [], avvisi: ["Mancano colonne necessarie: servono data, ora (o data e ora) e numero."] };
  }
  const contatti: Contatto[] = [];
  righe.slice(1).forEach((r, k) => {
    const c = dividiRiga(r, sep);
    const nr = k + 2;
    let quando: Date | undefined;
    if (iDataOra >= 0 && (iData < 0 || iData === iDataOra || iOra < 0)) {
      const v = (c[iDataOra] ?? "").trim();
      if (/^\d{4}-\d{2}-\d{2}T.*(Z|[+-]\d{2}:?\d{2})$/.test(v)) {
        const t = new Date(v); // ISO con fuso orario esplicito
        quando = Number.isNaN(t.getTime()) ? undefined : t;
      } else {
        const [d, o] = v.split(/[ T]+/);
        quando = leggiData(d ?? "", o ?? "");
      }
    } else {
      quando = leggiData(c[iData] ?? "", c[iOra] ?? "");
    }
    if (!quando) { avvisi.push(`Riga ${nr}: data o ora non leggibili, riga ignorata.`); return; }
    const canale = /whats|^wa$|messagg/.test(normalizza(c[iCanale] ?? "")) ? "whatsapp" : "chiamata";
    const dir = normalizza(c[iDir] ?? "");
    const direzione = /uscit|effettuat|^out|outgoing|inviat/.test(dir) ? "uscita" : "entrata";
    // L'esito può stare nella sua colonna oppure nella colonna del tipo (Ricevuta / Persa / Effettuata).
    const esito = normalizza(c[iEsito] ?? "") || dir;
    let risposta = true;
    if (canale === "chiamata" && direzione === "entrata") {
      if (/pers|non rispost|senza rispost|mancat|no answer|missed|occupat|segreteria/.test(esito)) risposta = false;
      else if (/rispost|answered|ricevut|received|^ok$|conclus/.test(esito)) risposta = true;
      else { avvisi.push(`Riga ${nr}: esito «${c[iEsito] ?? c[iDir] ?? ""}» non riconosciuto, contata come persa.`); risposta = false; }
    }
    const numero = normalizzaNumero(c[dueColonne && direzione === "uscita" ? iChiamato : iNumero] ?? "");
    contatti.push({ quando, numero, canale, direzione, risposta });
  });
  contatti.sort((a, b) => a.quando.getTime() - b.quando.getTime());
  return { contatti, avvisi };
}

/**
 * Unisce registro del concessionario e chiamate deviate. La stessa chiamata persa compare in tutti e due:
 * una chiamata deviata viene scartata se nel registro c'è una chiamata persa dello stesso numero entro 3 minuti.
 */
export function unisciFonti(registro: Contatto[], deviate: Contatto[]): Contatto[] {
  const FINESTRA = 3 * 60_000;
  const perseNelRegistro = new Map<string, number[]>();
  for (const r of registro) {
    if (r.canale !== "chiamata" || r.direzione !== "entrata" || r.risposta) continue;
    perseNelRegistro.set(r.numero, [...(perseNelRegistro.get(r.numero) ?? []), r.quando.getTime()]);
  }
  const extra = deviate.filter((d) =>
    !(perseNelRegistro.get(d.numero) ?? []).some((t) => Math.abs(t - d.quando.getTime()) <= FINESTRA));
  return [...registro, ...extra].sort((a, b) => a.quando.getTime() - b.quando.getTime());
}

/** Chiamate deviate al nostro numero durante l'audit: per definizione nessuno ha risposto. */
export function contattiDaEventi(eventi: Evento[]): Contatto[] {
  return eventi
    .filter((e) => e.tipo === "chiamata_persa" && e.dettagli?.audit === true)
    .map((e) => ({ quando: e.quando, numero: normalizzaNumero(e.telefono), canale: "chiamata" as const, direzione: "entrata" as const, risposta: false }));
}

// ---------- Calcolo ----------

export type Ipotesi = {
  appuntamentoPct: number; presentazionePct: number; acquistoPct: number; margine: number; canoneMensile: number;
  /** true se il margine l'ha indicato la concessionaria, false se è il valore di esempio. */
  margineIndicato?: boolean;
};
/** Le stesse ipotesi del calcolatore sul sito (lib/calc.ts e components/calculator.tsx). */
export const IPOTESI_PREDEFINITE: Ipotesi = { appuntamentoPct: 15, presentazionePct: 75, acquistoPct: 40, margine: 1800, canoneMensile: 500 };

export type Ricontatto = { entro10min: number; entro1ora: number; oltre1ora: number; mai: number; medianaSec?: number; nonVerificabile: boolean };

export type RisultatoAudit = {
  dal: string; // aaaa-mm-gg
  giorni: number;
  chiamateEntrata: number;
  chiamateRisposte: number;
  chiamatePerse: number;
  chiamateAnonimePerse: number;
  numeriPersi: number; // clienti (numeri) con almeno una chiamata persa
  numeriPersiFuoriOrario?: number;
  ricontattoChiamate: Ricontatto;
  whatsappMessaggi: number;
  whatsappNumeri: number;
  ricontattoWhatsapp: Ricontatto;
  persePerGiorno: Array<{ giorno: string; valore: number }>;
  persePerGiornoSettimana: number[]; // 0 = lunedì
  persePerFascia: number[]; // FASCE
  numeriDaRichiamare: Array<{ numero: string; primaChiamata: string; tentativi: number }>;
  stima: { contattiPersiMese: number; autoMese: number; margineMese: number; ipotesi: Ipotesi };
};

const FASCE: Array<[number, number, string]> = [
  [0, 9, "0-9"], [9, 13, "9-13"], [13, 15, "13-15"], [15, 19, "15-19"], [19, 21, "19-21"], [21, 24, "21-24"],
];
const GIORNI_BREVI = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];

function mediana(xs: number[]): number | undefined {
  if (xs.length === 0) return undefined;
  const s = [...xs].sort((a, b) => a - b);
  const k = Math.floor(s.length / 2);
  return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2;
}

/**
 * Per ogni numero rimasto senza risposta, quanto tempo è passato prima di riparlarci
 * (chiamata o messaggio in uscita, oppure una sua nuova chiamata con risposta).
 * `perNumero` raggruppa i contatti per numero, in ordine di tempo. Restituisce anche i numeri mai ricontattati.
 */
function calcolaRicontatto(primi: Map<string, Date>, perNumero: Map<string, Contatto[]>, verificabile: boolean) {
  const r: Ricontatto = { entro10min: 0, entro1ora: 0, oltre1ora: 0, mai: 0, nonVerificabile: !verificabile };
  const maiRicontattati: string[] = [];
  const tempi: number[] = [];
  for (const [numero, t0] of primi) {
    const dopo = (perNumero.get(numero) ?? []).find((c) => c.quando > t0 &&
      (c.direzione === "uscita" || (c.canale === "chiamata" && c.risposta)));
    if (!dopo) { r.mai++; maiRicontattati.push(numero); continue; }
    const sec = (dopo.quando.getTime() - t0.getTime()) / 1000;
    tempi.push(sec);
    if (sec <= 600) r.entro10min++;
    else if (sec <= 3600) r.entro1ora++;
    else r.oltre1ora++;
  }
  r.medianaSec = mediana(tempi);
  return { r, maiRicontattati };
}

export function calcolaAudit(
  contatti: Contatto[],
  opz: { dal: Date; giorni: number; orariApertura?: string; ipotesi?: Ipotesi },
): RisultatoAudit {
  if (!Number.isInteger(opz.giorni) || opz.giorni < 1 || opz.giorni > 90) throw new Error("La durata dell'audit va da 1 a 90 giorni interi.");
  const ipotesi = opz.ipotesi ?? IPOTESI_PREDEFINITE;
  for (const [nome, v] of Object.entries({ appuntamento: ipotesi.appuntamentoPct, presentazione: ipotesi.presentazionePct, acquisto: ipotesi.acquistoPct })) {
    if (!(v >= 0 && v <= 100)) throw new Error(`La percentuale «${nome}» va da 0 a 100, non ${v}.`);
  }
  const p0 = partiRoma(opz.dal);
  const inizio = dataRoma(p0.anno, p0.mese, p0.giorno, 0, 0);
  const fine = dataRoma(p0.anno, p0.mese, p0.giorno + opz.giorni, 0, 0);
  const nel = contatti.filter((c) => c.quando >= inizio && c.quando < fine);
  // Il registro può avere uscite anche dopo la fine del periodo: contano come ricontatto.
  const perNumero = new Map<string, Contatto[]>();
  for (const c of contatti) if (c.quando >= inizio && c.numero) perNumero.set(c.numero, [...(perNumero.get(c.numero) ?? []), c]);
  const verificabile = contatti.some((c) => c.direzione === "uscita");
  // Per WhatsApp le risposte si vedono solo se il registro contiene i messaggi in uscita.
  const waVerificabile = contatti.some((c) => c.canale === "whatsapp" && c.direzione === "uscita");

  const entrata = nel.filter((c) => c.canale === "chiamata" && c.direzione === "entrata");
  const perse = entrata.filter((c) => !c.risposta);
  const primePerse = new Map<string, Date>();
  const tentativi = new Map<string, number>();
  for (const c of perse) {
    if (!c.numero) continue;
    if (!primePerse.has(c.numero)) primePerse.set(c.numero, c.quando);
    tentativi.set(c.numero, (tentativi.get(c.numero) ?? 0) + 1);
  }

  const wa = nel.filter((c) => c.canale === "whatsapp" && c.direzione === "entrata" && c.numero);
  const primiWa = new Map<string, Date>();
  for (const c of wa) if (!primiWa.has(c.numero)) primiWa.set(c.numero, c.quando);

  const orario = opz.orariApertura ? leggiOrari(opz.orariApertura) : undefined;

  const persePerGiorno: RisultatoAudit["persePerGiorno"] = [];
  const indiceGiorno = new Map<string, number>();
  for (let g = 0; g < opz.giorni; g++) {
    const giorno = dataRoma(p0.anno, p0.mese, p0.giorno + g, 12, 0);
    const p = partiRoma(giorno);
    indiceGiorno.set(dataIso(giorno), g);
    persePerGiorno.push({ giorno: `${GIORNI_BREVI[(p.giornoSettimana + 6) % 7]} ${p.giorno}`, valore: 0 });
  }
  const persePerGiornoSettimana = [0, 0, 0, 0, 0, 0, 0];
  const persePerFascia = FASCE.map(() => 0);
  for (const c of perse) {
    const p = partiRoma(c.quando);
    persePerGiorno[indiceGiorno.get(dataIso(c.quando))!].valore++;
    persePerGiornoSettimana[(p.giornoSettimana + 6) % 7]++;
    const i = FASCE.findIndex(([a, b]) => p.ora >= a && p.ora < b);
    persePerFascia[i]++;
  }

  const { r: ricontattoChiamate, maiRicontattati } = calcolaRicontatto(primePerse, perNumero, verificabile);
  const { r: ricontattoWhatsapp } = calcolaRicontatto(primiWa, perNumero, waVerificabile);
  // Stima prudente: solo i clienti mai ricontattati (se il dato non c'è, tutti i numeri persi al telefono).
  // I messaggi WhatsApp entrano nella stima solo se si vedono anche le risposte.
  const daRecuperare = (verificabile ? ricontattoChiamate.mai : primePerse.size) + (waVerificabile ? ricontattoWhatsapp.mai : 0);
  const contattiPersiMese = (daRecuperare * 30) / opz.giorni;
  const autoMese = contattiPersiMese * (ipotesi.appuntamentoPct / 100) * (ipotesi.presentazionePct / 100) * (ipotesi.acquistoPct / 100);

  // Senza chiamate in uscita si escludono comunque i clienti che hanno richiamato e trovato risposta;
  // il documento avvisa che alcuni potrebbero essere già stati richiamati.
  const numeriDaRichiamare = maiRicontattati
    .map((numero) => ({ numero, primaChiamata: dataBreve(primePerse.get(numero)!), tentativi: tentativi.get(numero) ?? 1 }));

  return {
    dal: dataIso(opz.dal),
    giorni: opz.giorni,
    chiamateEntrata: entrata.length,
    chiamateRisposte: entrata.length - perse.length,
    chiamatePerse: perse.length,
    chiamateAnonimePerse: perse.filter((c) => !c.numero).length,
    numeriPersi: primePerse.size,
    numeriPersiFuoriOrario: orario ? [...primePerse.values()].filter((t) => !aperto(orario, t)).length : undefined,
    ricontattoChiamate,
    whatsappMessaggi: wa.length,
    whatsappNumeri: primiWa.size,
    ricontattoWhatsapp,
    persePerGiorno,
    persePerGiornoSettimana,
    persePerFascia,
    numeriDaRichiamare,
    stima: { contattiPersiMese, autoMese, margineMese: autoMese * ipotesi.margine, ipotesi },
  };
}

// ---------- Documento ----------

function mostraNumero(numero: string) {
  return numero.length > 6 ? `${numero.slice(0, 3)} ${numero.slice(3, -4)} ${numero.slice(-4)}` : numero;
}

function sezioneRicontatto(r: Ricontatto, totale: number, cosa: string) {
  if (r.nonVerificabile) {
    return `<p class="avviso">Il registro non contiene le chiamate in uscita: non si può sapere se e quando ${cosa} sono stati ricontattati.</p>`;
  }
  return tabella(
    ["Ricontattati", "Clienti", "Quota"],
    [
      ["Entro 10 minuti", r.entro10min, pct(r.entro10min, totale)],
      ["Tra 10 minuti e 1 ora", r.entro1ora, pct(r.entro1ora, totale)],
      ["Dopo più di 1 ora", r.oltre1ora, pct(r.oltre1ora, totale)],
      ["Mai", r.mai, pct(r.mai, totale)],
    ],
    [1, 2],
  ) + `<p class="piccolo">Tempo mediano per ricontattare chi è stato ricontattato: ${durata(r.medianaSec)}.</p>`;
}

export function auditHtml(r: RisultatoAudit, conc: Concessionaria, opz: { conElenco?: boolean; fonti: string[] }) {
  const [a, m, g] = r.dal.split("-").map(Number);
  const periodo = `dal ${isoInItaliano(r.dal)} al ${isoInItaliano(dataIso(dataRoma(a, m, g + r.giorni - 1, 12, 0)))} (${r.giorni} giorni)`;
  const s = r.stima;
  const ip = s.ipotesi;
  const corpo = `
${riquadri([
  { valore: n(r.chiamateEntrata), etichetta: "Chiamate ricevute" },
  { valore: n(r.chiamatePerse), etichetta: "Chiamate senza risposta", nota: pct(r.chiamatePerse, r.chiamateEntrata) + " del totale" },
  { valore: n(r.numeriPersi), etichetta: "Clienti diversi rimasti senza risposta", nota: r.chiamateAnonimePerse ? `più ${r.chiamateAnonimePerse} chiamate da numero nascosto` : undefined },
  r.ricontattoChiamate.nonVerificabile
    ? { valore: "n.d.", etichetta: "Mai ricontattati", nota: "manca il registro delle uscite" }
    : { valore: n(r.ricontattoChiamate.mai), etichetta: "Mai ricontattati", nota: pct(r.ricontattoChiamate.mai, r.numeriPersi) + " dei clienti persi" },
])}

<h2>Quando si perdono le chiamate</h2>
${r.numeriPersiFuoriOrario !== undefined ? `<p class="riquadro-testo">${n(r.numeriPersiFuoriOrario)} clienti su ${n(r.numeriPersi)} (${pct(r.numeriPersiFuoriOrario, r.numeriPersi)}) hanno chiamato per la prima volta a concessionaria chiusa (orari: ${esc(conc.orariApertura)}).</p>` : ""}
${grafico("Chiamate senza risposta, giorno per giorno", r.persePerGiorno.map((d) => ({ etichetta: d.giorno, valore: d.valore })), "Chiamate senza risposta per ciascun giorno del periodo")}
${grafico("Per fascia oraria", FASCE.map(([, , et], i) => ({ etichetta: et, valore: r.persePerFascia[i] })), "Chiamate senza risposta per fascia oraria")}
${grafico("Per giorno della settimana", GIORNI_BREVI.map((et, i) => ({ etichetta: et, valore: r.persePerGiornoSettimana[i] })), "Chiamate senza risposta per giorno della settimana")}

<h2>Quanto tempo per richiamare</h2>
${sezioneRicontatto(r.ricontattoChiamate, r.numeriPersi, "i clienti")}
<p class="piccolo">Riferimento: secondo MotorK (Italia), le richieste gestite entro 10 minuti hanno il doppio delle probabilità di diventare un contratto.</p>

${r.whatsappMessaggi > 0 ? `<h2>Messaggi WhatsApp</h2>
<p>${n(r.whatsappMessaggi)} messaggi ricevuti da ${n(r.whatsappNumeri)} clienti.</p>
${sezioneRicontatto(r.ricontattoWhatsapp, r.whatsappNumeri, "i clienti che hanno scritto")}` : ""}

<h2>Quanto può valere in un mese</h2>
<p class="riquadro-testo">Stima prudente: ${n(Math.round(s.contattiPersiMese))} clienti persi al mese, quindi circa <strong>${n(Math.round(s.autoMese * 10) / 10)} auto</strong> e <strong>${formatEuro(Math.round(s.margineMese))}</strong> di margine al mese che oggi non arrivano.</p>
${tabella(["Ipotesi (modificabili)", "Valore"], [
  ["Clienti persi in un mese", `${n(Math.round(s.contattiPersiMese))} (${r.ricontattoChiamate.nonVerificabile ? "tutti i clienti persi" : "solo i mai ricontattati"}, riportati a 30 giorni)`],
  ["Di questi, fissano una visita", `${ip.appuntamentoPct}%`],
  ["Si presentano alla visita", `${ip.presentazionePct}%`],
  ["Comprano", `${ip.acquistoPct}%`],
  ["Margine medio per auto", formatEuro(ip.margine)],
  ["Canone del servizio", `${formatEuro(ip.canoneMensile)} al mese`],
], [])}
<p class="piccolo">È una stima, non un risultato garantito: le percentuali sono ipotesi e si possono cambiare insieme. ${ip.margineIndicato ? "Il margine per auto è quello indicato dalla concessionaria." : "Il margine per auto è un valore di esempio: va sostituito con quello della concessionaria."}</p>

${opz.conElenco && r.numeriDaRichiamare.length ? `<h2>Clienti da richiamare</h2>
<p class="piccolo">${r.ricontattoChiamate.nonVerificabile
  ? "Tutti i numeri rimasti senza risposta: il registro non contiene le chiamate in uscita, quindi alcuni potrebbero essere già stati richiamati."
  : "Numeri rimasti senza risposta e mai ricontattati nel periodo."} Uso interno della concessionaria.</p>
${tabella(["Numero", "Prima chiamata", "Tentativi"], r.numeriDaRichiamare.map((x) => [mostraNumero(x.numero), x.primaChiamata, x.tentativi]), [2])}` : ""}

<h2>Come sono stati raccolti i dati</h2>
<ul>${opz.fonti.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
<p class="piccolo">Durante l'audit nessun cliente ha ricevuto messaggi: i contatti sono stati solo contati. Un cliente che chiama più volte conta una volta sola.</p>
<footer>Zero contatti persi · Audit dei contatti persi per ${esc(conc.nome)} · ${periodo}</footer>`;
  return pagina(`Audit dei contatti persi`, `${conc.nome} · ${periodo}`, corpo);
}
