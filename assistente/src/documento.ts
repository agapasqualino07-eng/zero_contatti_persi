// Pezzi comuni per i documenti da consegnare al concessionario (report mensile, audit):
// HTML stampabile in A4, riquadri con i numeri principali, grafici a barre semplici, tabelle.
// Grafici statici pensati per la stampa: una sola serie, un solo colore, valori scritti sulle barre.

export const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const num = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1, useGrouping: "always" });
export const n = (x: number) => num.format(x);
export const pct = (parte: number, totale: number) => (totale > 0 ? `${num.format((parte / totale) * 100)}%` : "n.d.");

export function durata(sec: number | undefined): string {
  if (sec === undefined) return "n.d.";
  if (sec < 90) return `${Math.round(sec)} secondi`;
  const min = sec / 60;
  if (min < 90) return `${Math.round(min)} minuti`;
  const ore = min / 60;
  if (ore < 48) return `${num.format(Math.round(ore * 10) / 10)} ore`;
  return `${num.format(Math.round(ore / 24))} giorni`;
}

export function riquadri(voci: Array<{ valore: string; etichetta: string; nota?: string }>) {
  return `<div class="riquadri">${voci
    .map((v) => `<div class="riquadro"><div class="valore">${esc(v.valore)}</div><div class="etichetta">${esc(v.etichetta)}</div>${v.nota ? `<div class="nota">${esc(v.nota)}</div>` : ""}</div>`)
    .join("")}</div>`;
}

export function tabella(intestazione: string[], righe: Array<Array<string | number>>, allineaDestra: number[] = []) {
  if (righe.length === 0) return `<p class="vuoto">Nessun dato.</p>`;
  const cl = (i: number) => (allineaDestra.includes(i) ? ' class="num"' : "");
  return `<table><thead><tr>${intestazione.map((h, i) => `<th${cl(i)}>${esc(h)}</th>`).join("")}</tr></thead><tbody>${righe
    // due spazi all'inizio = voce rientrata ("di cui ...")
    .map((r) => `<tr>${r.map((c, i) => `<td${cl(i)}>${esc(c).replace(/^ {2}/, '<span class="rientro"></span>')}</td>`).join("")}</tr>`)
    .join("")}</tbody></table>`;
}

/**
 * Grafico a barre verticali, una serie. Barre sottili con angoli superiori arrotondati e appoggiate alla base,
 * 2px di spazio tra barre, valore scritto sopra ogni barra (poche barre: si leggono tutte), griglia leggera.
 */
export function grafico(titolo: string, dati: Array<{ etichetta: string; valore: number }>, descrizione: string) {
  const L = 640, H = 200, sx = 34, basso = 34, alto = 18;
  const max = Math.max(1, ...dati.map((d) => d.valore));
  const passo = Math.max(1, Math.ceil(max / 4));
  const scala = (v: number) => ((H - basso - alto) * v) / (passo * Math.ceil(max / passo));
  const spazio = (L - sx) / Math.max(1, dati.length);
  const larg = Math.min(36, spazio - 2);
  const griglia: string[] = [];
  for (let v = 0; v <= passo * Math.ceil(max / passo); v += passo) {
    const y = H - basso - scala(v);
    griglia.push(`<line x1="${sx}" x2="${L}" y1="${y}" y2="${y}" class="griglia"/><text x="${sx - 6}" y="${y + 4}" class="asse" text-anchor="end">${v}</text>`);
  }
  const r = 4;
  const barre = dati.map((d, i) => {
    const x = sx + i * spazio + (spazio - larg) / 2;
    const h = scala(d.valore);
    const y = H - basso - h;
    const rr = Math.min(r, h, larg / 2);
    const forma = h > 0
      ? `<path class="barra" d="M${x},${H - basso} V${y + rr} Q${x},${y} ${x + rr},${y} H${x + larg - rr} Q${x + larg},${y} ${x + larg},${y + rr} V${H - basso} Z"/>`
      : "";
    const valore = `<text x="${x + larg / 2}" y="${y - 5}" class="valore-barra" text-anchor="middle">${d.valore}</text>`;
    const et = `<text x="${x + larg / 2}" y="${H - basso + 16}" class="asse" text-anchor="middle">${esc(d.etichetta)}</text>`;
    return forma + valore + et;
  });
  return `<figure class="grafico"><figcaption>${esc(titolo)}</figcaption><svg viewBox="0 0 ${L} ${H}" role="img" aria-label="${esc(descrizione)}">${griglia.join("")}<line x1="${sx}" x2="${L}" y1="${H - basso}" y2="${H - basso}" class="base"/>${barre.join("")}</svg></figure>`;
}

export function pagina(titolo: string, sottotitolo: string, corpo: string) {
  return `<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><title>${esc(titolo)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  @page { size: A4; margin: 16mm 14mm; }
  * { box-sizing: border-box; }
  body { font-family: Inter, "Helvetica Neue", Arial, sans-serif; color: #0F172A; margin: 0; background: #fff; font-size: 13px; line-height: 1.5; }
  main { max-width: 760px; margin: 0 auto; padding: 32px 20px; }
  header { border-bottom: 2px solid #0F172A; padding-bottom: 14px; margin-bottom: 22px; }
  .marchio { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: #15803D; font-weight: 700; }
  h1 { font-size: 26px; margin: 4px 0 2px; line-height: 1.2; }
  h2 { font-size: 16px; margin: 28px 0 10px; break-after: avoid; }
  .sotto { color: #475569; }
  .riquadri { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin: 8px 0 4px; }
  .riquadro { border: 1px solid #E2E8F0; border-radius: 10px; padding: 12px 14px; break-inside: avoid; }
  .riquadro .valore { font-size: 26px; font-weight: 700; line-height: 1.1; font-variant-numeric: tabular-nums; }
  .riquadro .etichetta { color: #334155; margin-top: 4px; }
  .riquadro .nota { color: #64748B; font-size: 11px; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; margin: 6px 0; break-inside: auto; }
  th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #E2E8F0; vertical-align: top; }
  th { font-size: 11px; text-transform: uppercase; letter-spacing: .04em; color: #475569; font-weight: 600; }
  td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
  tr { break-inside: avoid; }
  .rientro { display: inline-block; width: 18px; }
  .grafico { margin: 10px 0 6px; break-inside: avoid; }
  .grafico figcaption { font-weight: 600; margin-bottom: 4px; }
  .grafico svg { width: 100%; height: auto; display: block; }
  .barra { fill: #15803D; }
  .griglia { stroke: #EEF2F6; stroke-width: 1; }
  .base { stroke: #94A3B8; stroke-width: 1; }
  .asse { fill: #64748B; font-size: 11px; }
  .valore-barra { fill: #0F172A; font-size: 11px; font-weight: 600; }
  .riquadro-testo { background: #F8FAFC; border-left: 3px solid #15803D; padding: 10px 14px; margin: 10px 0; break-inside: avoid; }
  .avviso { background: #FFFBEB; border-left: 3px solid #B45309; padding: 10px 14px; margin: 10px 0; }
  .vuoto, .piccolo { color: #64748B; font-size: 11px; }
  ul { padding-left: 18px; }
  footer { margin-top: 32px; border-top: 1px solid #E2E8F0; padding-top: 10px; color: #64748B; font-size: 11px; }
</style></head>
<body><main>
<header><div class="marchio">Zero contatti persi</div><h1>${esc(titolo)}</h1><div class="sotto">${esc(sottotitolo)}</div></header>
${corpo}
</main></body></html>`;
}
