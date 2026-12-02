import type {
  MockDetailKpi,
  MockDiscountBreakdownLine,
  MockFranchiseTotal12Line,
} from "@/clientesDashboardMockData";
import type { CostManagementRowContext } from "../types/costManagement.types";
import { buildLast12MonthsComposition } from "./metricCompositionMonths.utils";

function hasKpiNumber(value: number | null | undefined): value is number {
  return value != null && Number.isFinite(value);
}

export function buildHierarchyKpisFromContext(
  context: CostManagementRowContext | undefined,
  options: { includeDiscounts: boolean; referenceMonth?: string },
): MockDetailKpi[] {
  if (!context) return [];

  const kpis: MockDetailKpi[] = [];

  const excedenteGrowth = -3.1;
  const discountGrowth = 1.5;
  const billingSeed =
    Math.round((context.total12 ?? context.media ?? 0) / 100_000) % 7;

  if (hasKpiNumber(context.media)) {
    kpis.push({ l: "Média últimos 3 meses", c: context.media });
  }
  if (hasKpiNumber(context.total12)) {
    const referenceMonth = options.referenceMonth ?? `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-01`;
    kpis.push({
      l: "Total últimos 12 meses",
      c: context.total12,
      total12MonthlyBilling: buildLast12MonthsComposition(
        context.total12,
        referenceMonth,
        billingSeed,
      ),
    });
  }
  if (hasKpiNumber(context.mrr)) {
    kpis.push({ l: "MRR", c: context.mrr });
  }
  if (hasKpiNumber(context.excedente)) {
    kpis.push({ l: "Excedente", c: context.excedente, growthPct: excedenteGrowth });
  }
  if (options.includeDiscounts && hasKpiNumber(context.discountValue)) {
    kpis.push({
      l: "Descontos",
      c: context.discountValue,
      growthPct: discountGrowth,
      discountSaldoRemanescente: context.discountSaldoRemanescente,
      discountBreakdown: context.discountBreakdown,
    });
  }

  return kpis;
}

export type { MockDiscountBreakdownLine, MockFranchiseTotal12Line };