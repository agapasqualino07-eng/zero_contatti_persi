export const offer = {
  monthlyPrice: 500,
  setupPrice: 1000,
  annualPrice: 5000,
  annualListPrice: 6000,
  promoDeadline: "31 gennaio 2027",
  auditDays: 14,
  responseMinutes: 2,
  activationDays: 7,
  ownerMinutes: 30,
  // Soglia della garanzia di copertura: PROPOSTA, da discutere e far rivedere a un legale.
  coverageThresholdPct: 5,
  exampleMargin: 1800,
} as const;

const rawNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");

export const whatsappConfigured = rawNumber.length >= 8;

export const siteConfig = {
  name: "Zero contatti persi",
  tagline: "Risposta in 2 minuti, 7 giorni su 7, per concessionarie e rivenditori auto",
  description:
    "Rispondiamo entro 2 minuti alle chiamate perse e ai messaggi WhatsApp della sua concessionaria, anche la sera e la domenica. Audit gratuito di 14 giorni a Catania e Sicilia orientale.",
  legalName: process.env.NEXT_PUBLIC_LEGAL_NAME ?? "",
  legalVat: process.env.NEXT_PUBLIC_LEGAL_VAT ?? "",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
};

export const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const defaultWhatsappMessage =
  "Buongiorno, sono il titolare di una concessionaria. Vorrei l'audit gratuito di 14 giorni sui contatti persi.";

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
