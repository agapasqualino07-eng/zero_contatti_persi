"use client";

import { useId, useState } from "react";
import { estimate, LIMITS } from "@/lib/calc";
import { CtaLink } from "./cta-link";

const nf = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1 });
const eur = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" });

function Field({ label, hint, value, onChange, suffix, max }: {
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  suffix?: string;
  max: number;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <div className="mt-1.5 flex items-center rounded-xl border border-line bg-card focus-within:border-ink">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          max={max}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-12 w-full rounded-xl bg-transparent px-4 tabular-nums text-lg outline-none"
        />
        {suffix && <span className="pr-4 text-muted">{suffix}</span>}
      </div>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Calculator({ monthlyFee }: { monthlyFee: number }) {
  const [contacts, setContacts] = useState("200");
  const [missedPct, setMissedPct] = useState("30");
  const [margin, setMargin] = useState("1800");
  const [appt, setAppt] = useState("15");
  const [show, setShow] = useState("75");
  const [buy, setBuy] = useState("40");

  const r = estimate({
    contacts: Number(contacts),
    missedPct: Number(missedPct),
    margin: Number(margin),
    monthlyFee,
    appointmentPct: Number(appt),
    showPct: Number(show),
    buyPct: Number(buy),
  });

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-5 rounded-3xl bg-card p-6 text-ink shadow-lift sm:p-8">
        <Field label="Contatti al mese" hint="Telefono, WhatsApp, portali e sito, tutti insieme." value={contacts} onChange={setContacts} max={LIMITS.contacts} />
        <Field label="Quanti restano senza risposta" hint="Se non lo sai, 30% è una stima prudente." value={missedPct} onChange={setMissedPct} suffix="%" max={LIMITS.pct} />
        <Field label="Margine medio per auto" value={margin} onChange={setMargin} suffix="€" max={LIMITS.margin} />
        <details className="rounded-xl border border-line px-4 py-3 text-sm">
          <summary className="cursor-pointer font-medium">Ipotesi usate nel calcolo</summary>
          <div className="mt-4 space-y-4">
            <Field label="Contatti recuperati che fissano una visita" value={appt} onChange={setAppt} suffix="%" max={LIMITS.pct} />
            <Field label="Visite a cui il cliente si presenta" value={show} onChange={setShow} suffix="%" max={LIMITS.pct} />
            <Field label="Visite che finiscono in acquisto" value={buy} onChange={setBuy} suffix="%" max={LIMITS.pct} />
          </div>
        </details>
      </div>

      <div className="flex flex-col justify-between rounded-3xl border border-white/15 bg-white/5 p-6 text-paper sm:p-8">
        <div aria-live="polite">
          <p className="text-sm text-paper/70">
            Su circa {nf.format(r.missed)} contatti persi al mese, ogni mese recuperi
          </p>
          <p className="mt-2 font-display text-7xl leading-none tracking-tight text-amber">
            {nf.format(r.extraCars)} <span className="text-3xl">auto</span>
          </p>
          <p className="mt-3 text-xl">
            circa <strong className="font-semibold">{eur.format(r.extraMargin)}</strong> di margine in più
          </p>
          <ul className="mt-6 space-y-2 border-t border-white/15 pt-5 text-paper/80">
            <li>
              Il canone di {eur.format(monthlyFee)} è coperto{" "}
              <strong className="text-paper">{nf.format(r.feeCoverage)} volte</strong>.
            </li>
            {r.monthsPerCar !== null && (
              <li>
                Ti basta recuperare <strong className="text-paper">1 auto ogni {nf.format(r.monthsPerCar)} mesi</strong> per ripagarlo.
              </li>
            )}
          </ul>
        </div>
        <div className="mt-8">
          <p className="mb-4 text-sm text-paper/60">
            È una stima costruita sulle tue cifre e su ipotesi modificabili. L&apos;audit di 14 giorni le sostituisce con i tuoi dati reali.
          </p>
          <CtaLink variant="bright" className="w-full sm:w-auto">Misuro i miei numeri veri, gratis</CtaLink>
        </div>
      </div>
    </div>
  );
}
