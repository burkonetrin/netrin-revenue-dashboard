import type {
  CostManagementMetrics,
  CostManagementRow,
} from "../types/costManagement.types";

const METRIC_SORT_KEYS = new Set<keyof CostManagementMetrics>([
  "cost",
  "unitCost",
  "revenue",
  "unitRevenue",
  "manualInvoiceRevenue",
  "directMargin",
  "directMarginPercent",
  "markup",
  "billableConsultations",
  "nonBillableConsultations",
  "cacheConsultations",
  "defaultCost",
]);

function hashSeed(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash + value.charCodeAt(index) * (index + 1)) % 997;
  }
  return hash;
}

function clientConsumptionSortValue(row: CostManagementRow): number {
  const context = row.context;
  const id = row.entity.value ?? `gf-${row.entity.label}`;
  const seed = hashSeed(id);
  const consUsed = context?.consUsed;
  const consLim = context?.consLim;
  if (consUsed != null && consLim != null && consLim > 0) {
    return Math.min(999, Math.round((consUsed / consLim) * 100));
  }
  return Math.min(140, 48 + (seed % 52));
}

function franchiseConsumptionSortValue(row: CostManagementRow): number {
  const usado = row.context?.consUsed;
  const lim = row.context?.consLim;
  if (usado == null || lim == null || lim <= 0) return 0;
  return usado / lim;
}

/** Valor numérico usado para ordenar linhas da Gestão Financeira por id de coluna. */
export function financialTableSortNumericValue(
  row: CostManagementRow,
  sortBy: string,
): number {
  if (METRIC_SORT_KEYS.has(sortBy as keyof CostManagementMetrics)) {
    const raw = row.metrics[sortBy as keyof CostManagementMetrics];
    const parsed = raw === null || raw === undefined ? 0 : Number(raw);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  switch (sortBy) {
    case "ltv":
      return row.context?.ltv ?? 0;
    case "minimo":
      return row.context?.minimo ?? 0;
    case "franchiseValue":
      return row.context?.valor ?? 0;
    case "excedente":
      return row.context?.excedente ?? 0;
    case "products":
      return row.context?.productsCount ?? 0;
    case "franchiseConsumption":
      return franchiseConsumptionSortValue(row);
    case "clientConsumption":
    case "contractConsumption":
      return clientConsumptionSortValue(row);
    default:
      return 0;
  }
}