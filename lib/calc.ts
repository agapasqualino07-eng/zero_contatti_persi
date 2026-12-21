export type CalcInput = {
  contacts: number;
  missedPct: number;
  margin: number;
  monthlyFee: number;
  appointmentPct: number;
  showPct: number;
  buyPct: number;
};

export type CalcResult = {
  missed: number;
  extraCars: number;
  extraMargin: number;
  feeCoverage: number;
  monthsPerCar: number | null;
};

export const LIMITS = {
  contacts: 5000,
  pct: 100,
  margin: 50000,
} as const;

// Valori non numerici (campo vuoto, NaN, Infinity) valgono come il minimo.
const clamp = (n: number, min: number, max: number) =>
  Number.isFinite(n) ? Math.min(Math.max(n, min), max) : min;

export function estimate(input: CalcInput): CalcResult {
  const contacts = clamp(input.contacts, 0, LIMITS.contacts);
  const missedPct = clamp(input.missedPct, 0, LIMITS.pct);
  const margin = clamp(input.margin, 0, LIMITS.margin);
  const monthlyFee = clamp(input.monthlyFee, 0, Number.MAX_SAFE_INTEGER);
  const chain =
    (clamp(input.appointmentPct, 0, LIMITS.pct) / 100) *
    (clamp(input.showPct, 0, LIMITS.pct) / 100) *
    (clamp(input.buyPct, 0, LIMITS.pct) / 100);

  const missed = (contacts * missedPct) / 100;
  const extraCars = missed * chain;
  const extraMargin = extraCars * margin;
  const hasFee = monthlyFee > 0;
  return {
    missed,
    extraCars,
    extraMargin,
    feeCoverage: hasFee ? extraMargin / monthlyFee : 0,
    // Mesi di canone coperti dal margine di una sola auto.
    monthsPerCar: hasFee && margin > 0 ? margin / monthlyFee : null,
  };
}
