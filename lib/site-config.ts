// Fine della promo: ultimo istante valido, ora italiana. È l'unico punto da cambiare
// per spostare la scadenza: etichette e testi della pagina derivano da qui.
const PROMO_ENDS_AT = new Date("2027-01-31T23:59:59+01:00");

const TZ = "Europe/Rome";
const fmtDate = (d: Date, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("it-IT", { timeZone: TZ, ...opts }).format(d);

const afterPromo = new Date(PROMO_ENDS_AT.getTime() + 1000);
const afterPromoDay = fmtDate(afterPromo, { day: "numeric" });

export const offer = {
  monthlyPrice: 500,
  setupPrice: 1000,
  annualPrice: 5000,
  annualListPrice: 6000,
  /** Es. "31 gennaio 2027" */
  promoDeadline: fmtDate(PROMO_ENDS_AT, { day: "numeric", month: "long", year: "numeric" }),
  /** Es. "gennaio 2027" */
  promoMonth: fmtDate(PROMO_ENDS_AT, { month: "long", year: "numeric" }),
  /** Es. "1° febbraio" */
  promoResume: `${afterPromoDay === "1" ? "1°" : afterPromoDay} ${fmtDate(afterPromo, { month: "long" })}`,
  auditDays: 14,
  responseMinutes: 2,
  activationDays: 7,
  ownerMinutes: 30,
  // Soglia della garanzia di copertura: PROPOSTA, da discutere e far rivedere a un legale.
  coverageThresholdPct: 5,
  exampleMargin: 1800,
} as const;

/**
 * La promo è ancora valida? Va chiamata a ogni render (non a livello di modulo):
 * la home si rigenera ogni ora, così dopo la scadenza i testi promo spariscono da soli.
 */
export function isPromoActive(now: Date = new Date()) {
  return now.getTime() <= PROMO_ENDS_AT.getTime();
}

// wa.me vuole solo cifre, con prefisso internazionale e senza "00" o "+" davanti.
const rawNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "").replace(/^0+/, "");

export const whatsappConfigured = rawNumber.length >= 8 && rawNumber.length <= 15;

export const siteConfig = {
  name: "Zero contatti persi",
  tagline: `Risposta in ${offer.responseMinutes} minuti, 7 giorni su 7, per concessionarie e rivenditori auto`,
  description: `Risposta entro ${offer.responseMinutes} minuti alle chiamate perse e ai messaggi WhatsApp della tua concessionaria, anche la sera e la domenica. Audit gratuito di ${offer.auditDays} giorni a Catania e Sicilia orientale.`,
  legalName: (process.env.NEXT_PUBLIC_LEGAL_NAME ?? "").trim(),
  legalVat: (process.env.NEXT_PUBLIC_LEGAL_VAT ?? "").trim(),
  contactEmail: (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim(),
};

function resolveSiteUrl() {
  const explicit = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim().replace(/\/+$/, "");
  if (explicit) return /^https?:\/\//.test(explicit) ? explicit : `https://${explicit}`;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

/** URL pubblico usato per canonical, Open Graph, sitemap e dati strutturati. */
export const siteUrl = resolveSiteUrl();

/**
 * Finché il numero WhatsApp manca i pulsanti non portano da nessuna parte:
 * la pagina è un'anteprima e non va fatta indicizzare.
 */
export const launchReady = whatsappConfigured;

export const defaultWhatsappMessage = `Buongiorno, sono il titolare di una concessionaria. Vorrei l'audit gratuito di ${offer.auditDays} giorni sui contatti persi.`;

export function ctaHref(message: string = defaultWhatsappMessage) {
  return whatsappConfigured
    ? `https://wa.me/${rawNumber}?text=${encodeURIComponent(message)}`
    : "#contatto";
}

const euro = new Intl.NumberFormat("it-IT", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
  useGrouping: "always",
});
export const formatEuro = (n: number) => euro.format(n);
