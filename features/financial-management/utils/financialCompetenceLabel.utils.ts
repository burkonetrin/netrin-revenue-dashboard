import { formatMonthYearShort } from "./metricCompositionMonths.utils";

function capitalizeMonthYearShort(raw: string) {
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

/** Converte YYYY-MM ou YYYY-MM-DD na competência curta (ex.: Set/26). */
export function formatFinancialCompetenceShort(monthKeyOrReference: string) {
  const monthKey = monthKeyOrReference.slice(0, 7);
  const [yearPart, monthPart] = monthKey.split("-").map(Number);
  const year = yearPart ?? new Date().getFullYear();
  const month = monthPart ?? new Date().getMonth() + 1;
  const short = formatMonthYearShort(new Date(year, month - 1, 1));
  const capitalized = capitalizeMonthYearShort(short);
  const slash = capitalized.lastIndexOf("/");
  if (slash < 0) return capitalized;
  const monthLabel = capitalized.slice(0, slash);
  const yearLabel = capitalized.slice(slash + 1);
  return `${monthLabel}/${String(yearLabel).slice(-2)}`;
}

/** Competência do filtro no subtítulo da página (ex.: Set/2026). */
export function formatFinancialCompetenceSubtitle(referenceMonth: string) {
  const parts = referenceMonth.split("-").map(Number);
  const year = parts[0] ?? new Date().getFullYear();
  const month = parts[1] ?? new Date().getMonth() + 1;
  const short = formatMonthYearShort(new Date(year, month - 1, 1));
  return capitalizeMonthYearShort(short);
}

export function formatFinancialReferenceRangeLabel(competenceFrom: string, competenceTo: string) {
  return `Ref. ${formatFinancialCompetenceShort(competenceFrom)} - ${formatFinancialCompetenceShort(competenceTo)}`;
}