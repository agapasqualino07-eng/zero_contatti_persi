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

const clamp = (n: number, min: number, max: number) =>
  Number.isFinite(n) ? Math.min(Math.max(n, min), max) : min;

export function estimate(input: CalcInput): CalcResult {
  const contacts = clamp(input.contacts, 0, 5000);
  const missedPct = clamp(input.missedPct, 0, 100);
  const margin = clamp(input.margin, 0, 50000);
  const chain =
    (clamp(input.appointmentPct, 0, 100) / 100) *
    (clamp(input.showPct, 0, 100) / 100) *
    (clamp(input.buyPct, 0, 100) / 100);

  const missed = (contacts * missedPct) / 100;
  const extraCars = missed * chain;
  const extraMargin = extraCars * margin;
  return {
    missed,
    extraCars,
    extraMargin,
    feeCoverage: input.monthlyFee > 0 ? extraMargin / input.monthlyFee : 0,
    monthsPerCar: margin > 0 ? margin / input.monthlyFee : null,
  };
}
