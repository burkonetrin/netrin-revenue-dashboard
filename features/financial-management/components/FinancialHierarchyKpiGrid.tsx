"use client";

import { HierarchyDetailKpiCards } from "@/components/clientes-mock-hero/DetailKpiGrid";
import type { CostManagementLevel, CostManagementRow } from "../types/costManagement.types";
import { buildHierarchyKpisFromContext } from "../utils/financialHierarchyKpi.utils";

const KPI_ON_EXPAND_LEVELS = new Set<CostManagementLevel>([
  "client",
  "contract",
  "product",
  "background_check_model",
  "deductible",
]);

export function FinancialHierarchyKpiGrid({
  row,
  parentLevel,
  referenceMonth,
}: {
  row: CostManagementRow;
  parentLevel: CostManagementLevel;
  referenceMonth: string;
}) {
  if (!KPI_ON_EXPAND_LEVELS.has(parentLevel)) return null;
  const items = buildHierarchyKpisFromContext(row.context, {
    includeDiscounts: parentLevel === "client",
    referenceMonth,
  });
  return <HierarchyDetailKpiCards items={items} narrowCards />;
}