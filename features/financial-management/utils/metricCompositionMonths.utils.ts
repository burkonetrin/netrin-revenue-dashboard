import type { MockMonthlyBillingLine } from "@/clientesDashboardMockData";

const MONTH_SHORT_PT = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
] as const;

export function formatMonthYearShort(date: Date) {
  return `${MONTH_SHORT_PT[date.getMonth()]}/${date.getFullYear()}`;
}

export type CompositionRoundMode = "integer" | "decimal";

function roundCompositionPart(value: number, mode: CompositionRoundMode) {
  if (mode === "decimal") {
    return Math.max(0, Number(value.toFixed(4)));
  }
  return Math.max(0, Math.round(value));
}

/** Distribui um total agregado nos N meses anteriores à competência de referência (protótipo). */
export function buildMonthsComposition(
  total: number,
  referenceMonth: string,
  seed: number,
  monthCount: number,
  roundMode: CompositionRoundMode = "integer",
): MockMonthlyBillingLine[] {
  const safeMonthCount = Math.max(1, monthCount);
  const parts = referenceMonth.split("-").map(Number);
  const year = parts[0] ?? new Date().getFullYear();
  const month = parts[1] ?? new Date().getMonth() + 1;
  const anchor = new Date(year, month - 1, 1);
  const weights = Array.from(
    { length: safeMonthCount },
    (_, index) => 0.7 + ((seed + index) % 4) * 0.08,
  );
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0);

  const lines: MockMonthlyBillingLine[] = [];
  let allocated = 0;

  for (let offset = 0; offset < safeMonthCount; offset += 1) {
    const date = new Date(
      anchor.getFullYear(),
      anchor.getMonth() - (safeMonthCount - 1 - offset),
      1,
    );
    const isLast = offset === safeMonthCount - 1;
    const raw = isLast ? total - allocated : (total * weights[offset]) / weightSum;
    const value = roundCompositionPart(raw, roundMode);
    allocated += value;
    lines.push({
      monthYear: formatMonthYearShort(date),
      value,
    });
  }

  return lines;
}

/** Distribui um total agregado nos 12 meses anteriores à competência de referência (protótipo). */
export function buildLast12MonthsComposition(
  total: number,
  referenceMonth: string,
  seed: number,
  roundMode: CompositionRoundMode = "integer",
): MockMonthlyBillingLine[] {
  return buildMonthsComposition(total, referenceMonth, seed, 12, roundMode);
}

export function metricCompositionSeed(entityLabel: string, metricKey: string): number {
  let hash = 0;
  const input = `${entityLabel}:${metricKey}`;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash + input.charCodeAt(index) * (index + 3)) % 997;
  }
  return hash;
}